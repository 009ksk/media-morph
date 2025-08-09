#!/bin/bash
# Media Morph ローカルデバッグ起動スクリプト

set -e

echo "🚀 Media Morph - Local Debug Setup"
echo "=================================="

# カラー設定
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# 前提条件チェック
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

# Docker確認
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker not found. Please install Docker first.${NC}"
    exit 1
fi

# Docker Compose確認
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose not found. Please install Docker Compose first.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker and Docker Compose found${NC}"

# 環境変数ファイル確認
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from example...${NC}"
    cp env.example .env
    echo -e "${GREEN}✅ .env file created${NC}"
fi

# Dockerイメージをビルド
echo -e "${BLUE}🐳 Building Docker images...${NC}"
docker-compose -f docker/docker-compose.yml build

# 前回のコンテナを停止・削除
echo -e "${BLUE}🧹 Cleaning up previous containers...${NC}"
docker-compose -f docker/docker-compose.yml down

# コンテナ起動
echo -e "${BLUE}🚀 Starting Media Morph containers...${NC}"
docker-compose -f docker/docker-compose.yml up -d

echo ""
echo -e "${GREEN}🎉 Media Morph is now running!${NC}"
echo ""
echo -e "${BLUE}📍 Access URLs:${NC}"
echo -e "   Frontend:  ${GREEN}http://localhost:3000${NC}"
echo -e "   Backend:   ${GREEN}http://localhost:8787${NC}"
echo -e "   Health:    ${GREEN}http://localhost:8787/health${NC}"
echo ""
echo -e "${BLUE}🔍 Debug Ports:${NC}"
echo -e "   Frontend Debug: ${YELLOW}localhost:9229${NC}"
echo -e "   Backend Debug:  ${YELLOW}localhost:9230${NC}"
echo ""
echo -e "${BLUE}🛠️  Debugging Options:${NC}"
echo -e "   1. ${YELLOW}VS Code${NC}: Use 'Debug Full Stack' configuration"
echo -e "   2. ${YELLOW}Chrome${NC}: Navigate to chrome://inspect"
echo -e "   3. ${YELLOW}Node.js${NC}: Connect to localhost:9230"
echo ""
echo -e "${BLUE}📋 Available Commands:${NC}"
echo -e "   View logs:    ${YELLOW}docker-compose -f docker/docker-compose.yml logs -f${NC}"
echo -e "   Stop:         ${YELLOW}docker-compose -f docker/docker-compose.yml down${NC}"
echo -e "   Restart:      ${YELLOW}docker-compose -f docker/docker-compose.yml restart${NC}"
echo ""
echo -e "${BLUE}🧪 API Testing:${NC}"
echo -e "   Test Canvas:  ${YELLOW}curl -X GET http://localhost:8787/health${NC}"
echo -e "   Test WASM:    ${YELLOW}curl -X GET http://localhost:8787/api/image-wasm/capabilities${NC}"
echo ""
echo -e "${GREEN}Happy debugging! 🐛✨${NC}"

# ログを表示
echo -e "${BLUE}📋 Showing container logs (Ctrl+C to exit)...${NC}"
sleep 2
docker-compose -f docker/docker-compose.yml logs -f

