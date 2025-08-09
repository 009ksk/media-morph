// 高性能画像リサイズ WASM モジュール
// Lanczos3, Mitchell, Catmull-Rom フィルターを実装

#include <cmath>
#include <algorithm>
#include <vector>

extern "C" {
    // メモリ管理
    void* malloc(size_t size);
    void free(void* ptr);
    
    // リサイズ関数
    void resize_image(
        unsigned char* input,
        int input_width,
        int input_height,
        unsigned char* output,
        int output_width,
        int output_height,
        int filter_type
    );
}

// フィルタータイプ
enum FilterType {
    NEAREST = 0,
    TRIANGLE = 1,
    CATMULL_ROM = 2,
    MITCHELL = 3,
    LANCZOS3 = 4
};

// フィルター関数
class ResampleFilter {
public:
    virtual ~ResampleFilter() = default;
    virtual double filter(double x) const = 0;
    virtual double support() const = 0;
};

// Lanczos3 フィルター
class Lanczos3Filter : public ResampleFilter {
public:
    double filter(double x) const override {
        x = std::abs(x);
        if (x < 3.0) {
            return sinc(x) * sinc(x / 3.0);
        }
        return 0.0;
    }
    
    double support() const override { return 3.0; }
    
private:
    double sinc(double x) const {
        if (std::abs(x) < 1e-8) return 1.0;
        x *= M_PI;
        return std::sin(x) / x;
    }
};

// Mitchell フィルター
class MitchellFilter : public ResampleFilter {
public:
    double filter(double x) const override {
        x = std::abs(x);
        if (x < 1.0) {
            return (21.0 * x * x * x - 36.0 * x * x + 16.0) / 18.0;
        } else if (x < 2.0) {
            return (-7.0 * x * x * x + 36.0 * x * x - 60.0 * x + 32.0) / 18.0;
        }
        return 0.0;
    }
    
    double support() const override { return 2.0; }
};

// Catmull-Rom フィルター
class CatmullRomFilter : public ResampleFilter {
public:
    double filter(double x) const override {
        x = std::abs(x);
        if (x < 1.0) {
            return 1.5 * x * x * x - 2.5 * x * x + 1.0;
        } else if (x < 2.0) {
            return -0.5 * x * x * x + 2.5 * x * x - 4.0 * x + 2.0;
        }
        return 0.0;
    }
    
    double support() const override { return 2.0; }
};

// Triangle (Bilinear) フィルター
class TriangleFilter : public ResampleFilter {
public:
    double filter(double x) const override {
        x = std::abs(x);
        if (x < 1.0) {
            return 1.0 - x;
        }
        return 0.0;
    }
    
    double support() const override { return 1.0; }
};

// Nearest Neighbor フィルター
class NearestFilter : public ResampleFilter {
public:
    double filter(double x) const override {
        return (std::abs(x) <= 0.5) ? 1.0 : 0.0;
    }
    
    double support() const override { return 0.5; }
};

// コントリビューション構造体
struct ContribType {
    int pixel;
    double weight;
};

struct Contrib {
    int n;
    std::vector<ContribType> p;
};

// フィルター係数の計算
std::vector<Contrib> calc_contrib(int src_size, int dst_size, const ResampleFilter& filter) {
    std::vector<Contrib> contrib(dst_size);
    double scale = static_cast<double>(src_size) / dst_size;
    double support = filter.support();
    
    if (scale < 1.0) {
        // アップサンプリング
        support = support / scale;
    }
    
    for (int i = 0; i < dst_size; i++) {
        double center = (i + 0.5) * scale - 0.5;
        int left = static_cast<int>(std::floor(center - support));
        int right = static_cast<int>(std::ceil(center + support));
        
        contrib[i].n = 0;
        contrib[i].p.clear();
        
        double total_weight = 0.0;
        
        for (int j = left; j <= right; j++) {
            double weight;
            if (scale < 1.0) {
                weight = filter.filter((center - j) * scale);
            } else {
                weight = filter.filter(center - j);
            }
            
            if (weight != 0.0) {
                int pixel = std::max(0, std::min(src_size - 1, j));
                contrib[i].p.push_back({pixel, weight});
                contrib[i].n++;
                total_weight += weight;
            }
        }
        
        // 重みの正規化
        if (total_weight > 0.0) {
            for (auto& p : contrib[i].p) {
                p.weight /= total_weight;
            }
        }
    }
    
    return contrib;
}

// 水平リサイズ
void resize_horizontal(
    const unsigned char* src, int src_width, int src_height,
    unsigned char* dst, int dst_width,
    const std::vector<Contrib>& contrib
) {
    for (int y = 0; y < src_height; y++) {
        for (int x = 0; x < dst_width; x++) {
            double r = 0.0, g = 0.0, b = 0.0, a = 0.0;
            
            for (int j = 0; j < contrib[x].n; j++) {
                int pixel = contrib[x].p[j].pixel;
                double weight = contrib[x].p[j].weight;
                
                int src_offset = (y * src_width + pixel) * 4;
                r += src[src_offset + 0] * weight;
                g += src[src_offset + 1] * weight;
                b += src[src_offset + 2] * weight;
                a += src[src_offset + 3] * weight;
            }
            
            int dst_offset = (y * dst_width + x) * 4;
            dst[dst_offset + 0] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, r + 0.5)));
            dst[dst_offset + 1] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, g + 0.5)));
            dst[dst_offset + 2] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, b + 0.5)));
            dst[dst_offset + 3] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, a + 0.5)));
        }
    }
}

// 垂直リサイズ
void resize_vertical(
    const unsigned char* src, int src_width, int src_height,
    unsigned char* dst, int dst_height,
    const std::vector<Contrib>& contrib
) {
    for (int x = 0; x < src_width; x++) {
        for (int y = 0; y < dst_height; y++) {
            double r = 0.0, g = 0.0, b = 0.0, a = 0.0;
            
            for (int j = 0; j < contrib[y].n; j++) {
                int pixel = contrib[y].p[j].pixel;
                double weight = contrib[y].p[j].weight;
                
                int src_offset = (pixel * src_width + x) * 4;
                r += src[src_offset + 0] * weight;
                g += src[src_offset + 1] * weight;
                b += src[src_offset + 2] * weight;
                a += src[src_offset + 3] * weight;
            }
            
            int dst_offset = (y * src_width + x) * 4;
            dst[dst_offset + 0] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, r + 0.5)));
            dst[dst_offset + 1] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, g + 0.5)));
            dst[dst_offset + 2] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, b + 0.5)));
            dst[dst_offset + 3] = static_cast<unsigned char>(std::max(0.0, std::min(255.0, a + 0.5)));
        }
    }
}

// メインのリサイズ関数
extern "C" void resize_image(
    unsigned char* input,
    int input_width,
    int input_height,
    unsigned char* output,
    int output_width,
    int output_height,
    int filter_type
) {
    // フィルター選択
    std::unique_ptr<ResampleFilter> filter;
    switch (filter_type) {
        case NEAREST:
            filter = std::make_unique<NearestFilter>();
            break;
        case TRIANGLE:
            filter = std::make_unique<TriangleFilter>();
            break;
        case CATMULL_ROM:
            filter = std::make_unique<CatmullRomFilter>();
            break;
        case MITCHELL:
            filter = std::make_unique<MitchellFilter>();
            break;
        case LANCZOS3:
        default:
            filter = std::make_unique<Lanczos3Filter>();
            break;
    }
    
    // 一時バッファ
    int temp_size = output_width * input_height * 4;
    unsigned char* temp = static_cast<unsigned char*>(malloc(temp_size));
    
    // 水平リサイズ
    auto h_contrib = calc_contrib(input_width, output_width, *filter);
    resize_horizontal(input, input_width, input_height, temp, output_width, h_contrib);
    
    // 垂直リサイズ
    auto v_contrib = calc_contrib(input_height, output_height, *filter);
    resize_vertical(temp, output_width, input_height, output, output_height, v_contrib);
    
    // 一時バッファ解放
    free(temp);
}

// メモリ管理関数（簡易実装）
static char memory_pool[1024 * 1024 * 4]; // 4MB
static size_t memory_offset = 0;

extern "C" void* malloc(size_t size) {
    if (memory_offset + size > sizeof(memory_pool)) {
        return nullptr;
    }
    void* ptr = memory_pool + memory_offset;
    memory_offset += size;
    return ptr;
}

extern "C" void free(void* ptr) {
    // 簡易実装：実際の解放は行わない
    // 本格的な実装では適切なメモリ管理を行う
}

