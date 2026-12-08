#!/usr/bin/env bash
# 一键构建 linux/amd64 生产镜像并通过 SSH 压缩管道部署至腾讯云 Kiri
set -euo pipefail

# 切换到项目根目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${PROJECT_ROOT}"

SSH_HOST="${SSH_HOST:-tencent-cloud}"
IMAGE_NAME="${IMAGE_NAME:-plain-week:latest}"
REMOTE_APP_DIR="${REMOTE_APP_DIR:-/opt/apps/plain-week}"
APP_PORT="${APP_PORT:-5182}"
APP_URL="${APP_URL:-http://129.204.148.229:${APP_PORT}}"
REGISTRATION_ENABLED="${REGISTRATION_ENABLED:-true}"
REGISTRATION_MAX_USERS="${REGISTRATION_MAX_USERS:-10}"

echo "==> [1/6] 使用 Kiri 构建 linux/amd64 镜像 (${IMAGE_NAME})..."
docker --context kiri build \
  --platform linux/amd64 \
  -f Dockerfile.release \
  --load \
  -t "${IMAGE_NAME}" \
  .

# 校验构建产物架构确实为 amd64
ARCH="$(docker --context kiri image inspect "${IMAGE_NAME}" --format '{{.Architecture}}')"
if [[ "${ARCH}" != "amd64" ]]; then
  echo "错误：镜像架构为 '${ARCH}'，预期应为 'amd64'。" >&2
  exit 1
fi
echo "    镜像架构校验通过：${ARCH}"

echo "==> [2/6] 通过 SSH 压缩管道直传镜像到云端 (${SSH_HOST})..."
docker --context kiri save "${IMAGE_NAME}" | gzip | ssh -o BatchMode=yes -o ConnectTimeout=15 "${SSH_HOST}" \
  'if [ -S /run/kiri/docker.sock ]; then export DOCKER_HOST="unix:///run/kiri/docker.sock"; fi; gunzip | docker load'

echo "==> [3/6] 准备云端持久化目录 (${REMOTE_APP_DIR}/storage)..."
ssh -o BatchMode=yes -o ConnectTimeout=10 "${SSH_HOST}" bash -s -- "${REMOTE_APP_DIR}" <<'EOF'
set -euo pipefail
APP_DIR="$1"
mkdir -p "${APP_DIR}/storage"
# 容器内 plainweek 用户 UID/GID 为 1000，确保挂载目录可写
chown -R 1000:1000 "${APP_DIR}/storage"
EOF

echo "==> [4/6] 同步 docker-compose.yml 到云端..."
scp -o BatchMode=yes -o ConnectTimeout=10 "${PROJECT_ROOT}/docker-compose.yml" "${SSH_HOST}:${REMOTE_APP_DIR}/docker-compose.yml"

echo "==> [5/6] 检查云端 .env 并重启容器..."
ssh -o BatchMode=yes -o ConnectTimeout=10 "${SSH_HOST}" bash -s -- \
  "${REMOTE_APP_DIR}" "${IMAGE_NAME}" "${APP_PORT}" "${APP_URL}" "${REGISTRATION_ENABLED}" "${REGISTRATION_MAX_USERS}" <<'EOF'
set -euo pipefail
APP_DIR="$1"
IMAGE_NAME="$2"
APP_PORT="$3"
APP_URL="$4"
REGISTRATION_ENABLED="$5"
REGISTRATION_MAX_USERS="$6"

if [ -S /run/kiri/docker.sock ]; then
  export DOCKER_HOST="unix:///run/kiri/docker.sock"
fi

cd "${APP_DIR}"

# 仅在首次部署 .env 不存在时初始化，后续发布保留已有密钥与配置
if [ ! -f .env ]; then
  GENERATED_KEY="base64:$(openssl rand -base64 32)"
  cat > .env <<ENVFILE
IMAGE_NAME=${IMAGE_NAME}
APP_PORT=${APP_PORT}
APP_URL=${APP_URL}
APP_KEY=${GENERATED_KEY}
REGISTRATION_ENABLED=${REGISTRATION_ENABLED}
REGISTRATION_MAX_USERS=${REGISTRATION_MAX_USERS}
ENVFILE
  chmod 600 .env
  echo "    已初始化云端 .env（已自动生成随机 APP_KEY，未打印明文）"
else
  echo "    云端 .env 已存在，保留现有配置"
fi

docker compose up -d --no-build --force-recreate --remove-orphans
docker image prune -f
EOF

echo "==> [6/6] 等待服务健康检查与回环验证..."
ssh -o BatchMode=yes -o ConnectTimeout=10 "${SSH_HOST}" bash -s -- "${APP_PORT}" <<'EOF'
set -euo pipefail
PORT="$1"
if [ -S /run/kiri/docker.sock ]; then
  export DOCKER_HOST="unix:///run/kiri/docker.sock"
fi

for i in $(seq 1 30); do
  STATUS="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' plain-week 2>/dev/null || echo "starting")"
  if [[ "${STATUS}" == "healthy" ]]; then
    break
  fi
  sleep 2
done

UP_CODE="$(curl -fsS -o /dev/null -w "%{http_code}" "http://127.0.0.1:${PORT}/up")"
HOME_CODE="$(curl -fsS -o /dev/null -w "%{http_code}" "http://127.0.0.1:${PORT}/")"
echo "    健康检查状态：${STATUS} | /up=${UP_CODE} | /=${HOME_CODE}"
EOF

echo "==> plain-week 部署完成，访问地址：${APP_URL}"
