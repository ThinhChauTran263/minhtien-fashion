# Hướng dẫn Deploy Production — Minh Tien Fashion

Tài liệu này là runbook deploy duy nhất. Có 2 options:

| | Option A: VPS self-host (KHUYẾN NGHỊ giai đoạn đầu) | Option B: Vercel + AWS ECS |
|---|---|---|
| Web | Docker trên cùng VPS | Vercel |
| API | Docker trên cùng VPS | ECS Fargate |
| DB/Redis/Search | Postgres + Redis + Meilisearch trong compose | RDS + ElastiCache (+ Meilisearch tự host hoặc bỏ qua) |
| Chi phí | ~$12-24/tháng (1 VPS 4GB) | ~$60-90/tháng |
| Độ phức tạp | Thấp: 1 file compose + 1 file env | Cao: ECR, ECS, ALB, RDS, Secrets Manager... |

Cả 2 options đều dùng chung phần **Checklist go-live** ở cuối.

---

## OPTION A: Self-host 1 VPS bằng Docker Compose (khuyến nghị)

### A.0. Yêu cầu VPS tối thiểu

| Tài nguyên | Tối thiểu | Khuyến nghị |
|---|---|---|
| RAM | 4 GB | 8 GB |
| CPU | 2 vCPU | 4 vCPU |
| Disk | 40 GB SSD | 80 GB SSD |
| OS | Ubuntu 22.04/24.04 LTS | Ubuntu 24.04 LTS |

Lý do 4GB RAM: web (Next.js) ~500MB, api ~400MB, postgres ~300MB, meilisearch ~500MB-1GB, redis ~100MB, cộng dự phòng cho build image.

Nhà cung cấp gợi ý: Hetzner CX32 (~€12), DigitalOcean Basic 4GB ($24), hoặc Vietnix/LongVan trong nước nếu cần latency thấp cho VNPay/MoMo IPN.

Mở firewall: chỉ `22` (SSH), `80` + `443` (web). **Không mở 3000/4000/5432/6379/7700 ra internet** — compose đã bind api/web vào `127.0.0.1`.

### A.1. Cài Docker trên VPS

SSH vào VPS (user có sudo), chạy từng lệnh:

```bash
# 1. Update hệ thống
sudo apt update && sudo apt upgrade -y

# 2. Cài Docker (script chính thức của Docker)
curl -fsSL https://get.docker.com | sudo sh

# 3. Cho user hiện tại chạy docker không cần sudo (log out/in lại sau lệnh này)
sudo usermod -aG docker $USER
# -> Thoát SSH và SSH lại để group có hiệu lực

# 4. Kiểm tra
docker --version            # kỳ vọng: Docker version 26+
docker compose version      # kỳ vọng: v2.x (compose plugin, KHÔNG phải docker-compose v1)
```

> Nếu VPS đã có sẵn `docker-compose` v1 (Python), gỡ đi để tránh nhầm lệnh:
> `sudo apt remove -y docker-compose`

### A.2. Clone repo

```bash
# Cài git nếu chưa có
sudo apt install -y git

# Clone về thư mục chuẩn
sudo mkdir -p /opt/mtf && sudo chown $USER:$USER /opt/mtf
git clone https://github.com/<org>/minh-tien-fashion.git /opt/mtf/app
cd /opt/mtf/app
git checkout main
```

Thay `<org>` bằng GitHub org/user thật của repo.

### A.3. Tạo file `.env.production`

```bash
cd /opt/mtf/app
cp .env.production.example .env.production
chmod 600 .env.production   # chỉ owner đọc được (chứa secrets)
nano .env.production        # hoặc vim
```

Điền **tất cả biến [BẮT BUỘC]** theo chú thích trong file mẫu. Tối thiểu:

1. Sinh secrets ngẫu nhiên (chạy trên VPS, copy output vào file):
   ```bash
   openssl rand -hex 32   # -> JWT_SECRET
   openssl rand -hex 32   # -> JWT_REFRESH_SECRET
   openssl rand -hex 16   # -> POSTGRES_PASSWORD
   openssl rand -hex 32   # -> MEILISEARCH_API_KEY
   openssl rand -hex 24   # -> GHN_WEBHOOK_SECRET (nếu dùng webhook GHN)
   ```
2. Đổi domain: `CORS_ORIGIN`, `FRONTEND_URL`, `API_URL`, `NEXT_PUBLIC_API_URL`,
   `NEXT_PUBLIC_SITE_URL`, `VNPAY_RETURN_URL`, `MOMO_RETURN_URL`, `MOMO_IPN_URL`,
   `RESET_PASSWORD_URL` → domain thật.
3. Điền credentials thanh toán (VNPay/MoMo), GHN, Google OAuth nếu dùng.

> `DATABASE_URL`/`REDIS_URL`/`MEILISEARCH_HOST` **không cần** điền cho Option A —
> `docker-compose.prod.yml` tự dựng URL nội bộ từ `POSTGRES_*` và tên service.

### A.4. Build và chạy stack

```bash
cd /opt/mtf/app

# Build image + chạy nền toàn bộ 5 service
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build

# Theo dõi log lần đầu (Ctrl+C để thoát, container vẫn chạy)
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f --tail=50

# Kiểm tra health tất cả service
docker compose --env-file .env.production -f docker-compose.prod.yml ps
# Kỳ vọng: api/web/postgres/redis/meilisearch đều "healthy" sau 1-2 phút
```

### A.5. Migrate database + seed admin

```bash
cd /opt/mtf/app

# 1. Chạy migration (bắt buộc, lần đầu và mỗi khi update code có migration mới)
docker compose --env-file .env.production -f docker-compose.prod.yml exec api npx prisma migrate deploy

# 2. Seed dữ liệu ban đầu (chỉ lần đầu)
docker compose --env-file .env.production -f docker-compose.prod.yml exec api npx prisma db seed
```

> **CẢNH BÁO seed:** file `apps/api/prisma/seed.ts` hiện tại seed cả tài khoản
> demo (`admin@minhtien.vn / admin123`, customer mẫu, voucher mẫu...).
> Sau khi seed xong, **đổi ngay mật khẩu admin** trong trang quản trị,
> và KHÔNG chạy seed lại trên DB đã có dữ liệu thật (seed dùng `create`, chạy
> lại sẽ lỗi trùng unique). Team BE sẽ tách seed admin tối thiểu riêng —
> xem `docs/agent-output/infra-report.md`.
>
> **Lưu ý tooling:** image api prod đã bake sẵn `prisma` CLI + `tsx` vào PATH
> (chúng là devDependencies nên `--omit=dev` vốn bỏ qua — Dockerfile đã cài riêng
> vào `/opt/prodtools`). Nhờ đó `prisma migrate deploy`, `prisma db seed` và
> `search:sync-products` chạy được trong container mà không cần tải gói từ mạng.

### A.6. Sync Meilisearch (tìm kiếm sản phẩm)

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml exec api npm run search:sync-products --workspace=@mtf/api
```

Nếu bỏ qua bước này, web vẫn chạy nhưng API search fallback sang query Postgres
(chậm hơn, vẫn đúng).

### A.7. Trỏ domain + SSL (Caddy — tự động HTTPS)

Dùng **Caddy** làm reverse proxy: tự xin + gia hạn SSL Let's Encrypt, config 10 dòng.

**Bước 1 — Trỏ DNS:** tại nhà cung cấp domain, tạo 2 bản ghi A về IP VPS:

| Host | Type | Value |
|---|---|---|
| `minhtien.vn` (apex, dùng `@`) | A | `<IP-VPS>` |
| `api` | A | `<IP-VPS>` |

Chờ DNS propagate (kiểm tra: `dig +short minhtien.vn` và `dig +short api.minhtien.vn`
trả về IP VPS).

**Bước 2 — Cài Caddy:**

```bash
sudo apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo apt update && sudo apt install -y caddy
```

**Bước 3 — Config `/etc/caddy/Caddyfile`** (thay domain thật):

```caddy
minhtien.vn, www.minhtien.vn {
	reverse_proxy 127.0.0.1:3000
}

api.minhtien.vn {
	reverse_proxy 127.0.0.1:4000
}
```

**Bước 4 — Reload và kiểm tra:**

```bash
sudo caddy fmt --overwrite /etc/caddy/Caddyfile   # chuẩn hoá format
sudo caddy validate --config /etc/caddy/Caddyfile # kỳ vọng: Valid configuration
sudo systemctl reload caddy

# Kiểm tra HTTPS (lần đầu Caddy mất ~30s để xin cert)
curl -s https://api.minhtien.vn/health
# Kỳ vọng: {"api":"ok","database":"ok","redis":"ok","timestamp":"..."}
curl -sI https://minhtien.vn | head -3
# Kỳ vọng: HTTP/2 200
```

### A.8. Backup Postgres tự động (pg_dump + cron)

```bash
# 1. Tạo thư mục + script backup
sudo mkdir -p /opt/mtf/backups && sudo chown $USER:$USER /opt/mtf/backups
cat > /opt/mtf/backup-postgres.sh << 'EOF'
#!/bin/bash
set -euo pipefail
BACKUP_DIR=/opt/mtf/backups
KEEP_DAYS=14
FILE="$BACKUP_DIR/mtf-$(date +%F-%H%M).sql.gz"
cd /opt/mtf/app
docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U "${POSTGRES_USER:-mtf}" "${POSTGRES_DB:-minh_tien_fashion}" | gzip > "$FILE"
find "$BACKUP_DIR" -name 'mtf-*.sql.gz' -mtime +$KEEP_DAYS -delete
echo "Backup OK: $FILE"
EOF
chmod +x /opt/mtf/backup-postgres.sh

# 2. Load POSTGRES_* từ .env.production cho script (an toàn: file chmod 600)
# Thêm 2 dòng đầu script nếu muốn đọc tự động:
#   set -a; source /opt/mtf/app/.env.production; set +a

# 3. Chạy thử 1 lần
/opt/mtf/backup-postgres.sh
ls -lh /opt/mtf/backups/

# 4. Hẹn giờ 2h sáng mỗi ngày
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/mtf/backup-postgres.sh >> /opt/mtf/backups/cron.log 2>&1") | crontab -
```

Khôi phục khi cần:

```bash
gunzip -c /opt/mtf/backups/mtf-<ngày>.sql.gz | \
  docker compose --env-file .env.production -f docker-compose.prod.yml exec -T postgres \
  psql -U mtf -d minh_tien_fashion
```

> Ngoài pg_dump, nên bật thêm **snapshot tự động của nhà cung cấp VPS**
> (Hetzner/DO đều có, ~20% giá VPS) để chống mất cả ổ đĩa.

### A.9. Update version mới

```bash
cd /opt/mtf/app
git pull origin main

# Rebuild service có code đổi (api/web) + restart
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build api web

# Nếu release có migration mới:
docker compose --env-file .env.production -f docker-compose.prod.yml exec api npx prisma migrate deploy

# Kiểm tra
docker compose --env-file .env.production -f docker-compose.prod.yml ps
curl -s https://api.minhtien.vn/health
```

> `NEXT_PUBLIC_*` được bake vào image web **lúc build**. Đổi URL public
> trong `.env.production` → phải rebuild web:
> `docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build web`

### A.10. Lệnh vận hành nhanh

```bash
cd /opt/mtf/app
docker compose --env-file .env.production -f docker-compose.prod.yml ps          # trạng thái
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f api # log API realtime
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f web # log Web realtime
docker compose --env-file .env.production -f docker-compose.prod.yml restart api # restart 1 service
docker compose --env-file .env.production -f docker-compose.prod.yml down        # dừng toàn bộ (giữ data volumes)
docker system df && docker system prune -f            # dọn image/layer cũ khi đầy disk
```

---

## OPTION B: Vercel (web) + AWS ECS (api)

Dùng khi traffic lớn cần auto-scale, hoặc công ty đã chuẩn hoá trên AWS.
Region chuẩn toàn bộ tài liệu: **`ap-southeast-1` (Singapore)**.

### B.0. Kiến trúc

```
                    ┌─────────────────┐
                    │  Vercel (Web)   │  https://minhtien.vn
                    └────────┬────────┘
                             │
                             ▼
┌────────────────────────────────────────────────┐
│  AWS (ap-southeast-1)                           │
│   Route53 → ALB → ECS Fargate (mtf-api)         │  https://api.minhtien.vn
│                  ↓                               │
│   RDS Postgres   ElastiCache Redis               │
│   S3 + CloudFront (ảnh sản phẩm)                 │
│   SES (email)  Secrets Manager (env vars)        │
└────────────────────────────────────────────────┘
```

### B.1. Checklist TÀI NGUYÊN AWS phải tạo trước (làm 1 lần, bằng tay)

Đánh dấu từng mục. Lệnh mẫu dùng AWS CLI v2 đã cấu hình (`aws configure`).

- [ ] **1. VPC + Subnets** (dùng default VPC cho nhanh, hoặc tạo riêng):
  Cần 2 public subnets (cho ALB) + 2 private subnets (cho ECS/RDS/Redis).
  Ghi lại `subnet-xxx`, `sg-xxx`.
- [ ] **2. ECR repository** cho image API:
  ```bash
  aws ecr create-repository --repository-name mtf-api --region ap-southeast-1
  ```
- [ ] **3. ECS cluster**:
  ```bash
  aws ecs create-cluster --cluster-name mtf-cluster --region ap-southeast-1
  ```
- [ ] **4. RDS Postgres 16** (private subnet, không public):
  ```bash
  aws rds create-db-instance \
    --db-instance-identifier mtf-postgres \
    --db-instance-class db.t3.micro \
    --engine postgres --engine-version 16 \
    --master-username postgres \
    --master-user-password '<STRONG_PASSWORD>' \
    --allocated-storage 20 \
    --db-name minh_tien_fashion \
    --no-publicly-accessible \
    --vpc-security-group-ids sg-xxx \
    --db-subnet-group-name <subnet-group> \
    --region ap-southeast-1
  ```
  Lưu endpoint → điền vào secret `mtf/database-url`.
- [ ] **5. ElastiCache Redis 7** (private subnet):
  ```bash
  aws elasticache create-cache-cluster \
    --cache-cluster-id mtf-redis \
    --engine redis --cache-node-type cache.t3.micro \
    --num-cache-nodes 1 \
    --security-group-ids sg-xxx \
    --region ap-southeast-1
  ```
  Lưu endpoint → điền vào secret `mtf/redis-url` dạng `redis://<endpoint>:6379`.
- [ ] **6. Secrets Manager** — tạo đủ các key (xem bảng đầy đủ ở B.3):
  ```bash
  aws secretsmanager create-secret --region ap-southeast-1 \
    --name mtf/database-url \
    --secret-string "postgresql://postgres:<PASS>@<rds-endpoint>:5432/minh_tien_fashion"
  aws secretsmanager create-secret --region ap-southeast-1 \
    --name mtf/redis-url --secret-string "redis://<redis-endpoint>:6379"
  aws secretsmanager create-secret --region ap-southeast-1 \
    --name mtf/jwt-secret --secret-string "$(openssl rand -hex 32)"
  aws secretsmanager create-secret --region ap-southeast-1 \
    --name mtf/jwt-refresh-secret --secret-string "$(openssl rand -hex 32)"
  # ... + vnpay/momo keys (bảng B.3)
  ```
- [ ] **7. IAM roles cho ECS task**:
  - `ecsTaskExecutionRole` (AWS managed policy `AmazonECSTaskExecutionRolePolicy` +
    quyền đọc Secrets Manager trên → xem B.2)
  - `mtf-api-task-role` (quyền S3 + SES runtime cho app)
- [ ] **8. ALB + Target Group + ACM certificate**:
  - Target group `mtf-api-tg`: port 4000, health check path `/health`.
  - ALB với listener 443 (HTTPS) forward về target group.
  - ACM certificate cho `api.minhtien.vn` (validate qua DNS).
- [ ] **9. ECS Service** gắn ALB:
  ```bash
  aws ecs create-service \
    --cluster mtf-cluster --service-name mtf-api \
    --task-definition mtf-api \
    --desired-count 1 --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
    --load-balancers "targetGroupArn=<tg-arn>,containerName=mtf-api,containerPort=4000" \
    --region ap-southeast-1
  ```
- [ ] **10. S3 bucket + CloudFront** cho ảnh sản phẩm:
  ```bash
  aws s3 mb s3://minh-tien-fashion --region ap-southeast-1
  aws s3api put-bucket-cors --bucket minh-tien-fashion \
    --cors-configuration file://docker/s3-cors.json
  ```
  Tạo CloudFront distribution origin S3, HTTPS only. Lưu domain `dXXXX.cloudfront.net`.
- [ ] **11. SES**: verify domain `minhtien.vn` (hoặc email `no-reply@minhtien.vn`),
  thoát sandbox nếu gửi cho user thật.
- [ ] **12. Route53**: A record alias `api.minhtien.vn` → ALB.
- [ ] **13. Vercel project**: import repo, root directory `apps/web`,
  điền Production Environment Variables = bảng GitHub Secrets B.3 (phần web).

### B.2. IAM policy đọc Secrets cho ecsTaskExecutionRole

`ecsTaskExecutionRole` cần thêm policy sau (thay `ACCOUNT_ID`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["secretsmanager:GetSecretValue"],
      "Resource": ["arn:aws:secretsmanager:ap-southeast-1:ACCOUNT_ID:secret:mtf/*"]
    }
  ]
}
```

### B.3. Bảng GitHub Secrets phải set (repo Settings → Secrets → Actions)

**Cho workflow `deploy-api.yml` (AWS/ECS):**

| Secret | Giá trị | Ghi chú |
|---|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user key | Quyền: ECR push, ECS update/wait, (không cần RDS trực tiếp) |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret | Tương ứng |
| `DATABASE_URL` | `postgresql://...rds...:5432/minh_tien_fashion` | CI dùng chạy `prisma migrate deploy`. RDS private → runner GitHub KHÔNG tới được: hoặc bật RDS public tạm lúc deploy, hoặc chạy migrate từ ECS task (xem B.5) |
| `DIRECT_DATABASE_URL` | Giống `DATABASE_URL` | Schema yêu cầu `directUrl` |
| `SHADOW_DATABASE_URL` | DB tạm cho migrate | Có thể trỏ cùng RDS với db name khác |

**Cho workflow `deploy-web.yml` + `preview.yml` (Vercel):**

| Secret | Giá trị |
|---|---|
| `VERCEL_TOKEN` | Token từ vercel.com/account/tokens |
| `VERCEL_ORG_ID` | Lấy từ `.vercel/project.json` sau khi `vercel link` |
| `VERCEL_PROJECT_ID` | Lấy từ `.vercel/project.json` sau khi `vercel link` |
| `PROD_API_URL` | `https://api.minhtien.vn` |
| `PROD_SITE_URL` | `https://minhtien.vn` |
| `GOOGLE_CLIENT_ID` | OAuth client id (web) |
| `NEXT_PUBLIC_GA_ID` | (optional) Google Analytics 4 |
| `NEXT_PUBLIC_FB_PIXEL_ID` | (optional) Facebook Pixel |
| `NEXT_PUBLIC_TAWK_PROPERTY_ID` | (optional) Tawk.to |
| `NEXT_PUBLIC_TAWK_WIDGET_ID` | (optional) Tawk.to |

**Secrets Manager keys trên AWS** (task definition đọc lúc runtime):

`mtf/database-url`, `mtf/redis-url`, `mtf/jwt-secret`, `mtf/jwt-refresh-secret`,
`mtf/vnpay-tmn-code`, `mtf/vnpay-hash-secret`, `mtf/momo-partner-code`,
`mtf/momo-access-key`, `mtf/momo-secret-key`.

> Các biến không-secret (URL thanh toán, CORS, GHN...) nằm sẵn trong
> `docker/ecs-task-definition.json` → sửa file rồi register lại (B.4).
> Nếu thêm biến mới, sửa cả file JSON lẫn bảng này.

### B.4. Register task definition từ file có sẵn

```bash
# 1. Sửa docker/ecs-task-definition.json: thay mọi "ACCOUNT_ID" bằng AWS account id thật
#    Kiểm tra nhanh:
grep -c ACCOUNT_ID docker/ecs-task-definition.json   # kỳ vọng: 0 sau khi thay

# 2. Register revision mới
aws ecs register-task-definition \
  --cli-input-json file://docker/ecs-task-definition.json \
  --region ap-southeast-1

# 3. Update service dùng revision mới (hoặc để CI tự force-new-deployment)
aws ecs update-service \
  --cluster mtf-cluster --service mtf-api \
  --task-definition mtf-api --force-new-deployment \
  --region ap-southeast-1
```

### B.5. Chạy migrate DB trên RDS (3 cách, chọn 1)

RDS nằm private subnet nên máy local/CI không kết nối trực tiếp được:

1. **ECS one-off task (khuyến nghị):** chạy task `mtf-api` với command override
   `npx prisma migrate deploy` rồi cho task tự tắt. Chạy trong cùng VPC → tới được RDS.
2. **Bastion/EC2 nhảy:** SSH vào EC2 cùng VPC, chạy `npx prisma migrate deploy`
   với `DATABASE_URL` trỏ RDS endpoint.
3. **Bật public tạm thời:** set RDS publicly accessible + security group mở IP của bạn,
   migrate xong tắt ngay. Chỉ dùng khẩn cấp.

### B.6. Deploy web lên Vercel (lần đầu, bằng tay)

1. Vercel → New Project → Import repo → Root directory: `apps/web`.
2. Production Environment Variables: điền theo bảng B.3 (phần web).
3. Deploy. Sau lần đầu, mỗi push `main` (đụng `apps/web/**`) CI tự deploy prod;
   mỗi PR CI tự tạo preview URL.

### B.7. Chi phí ước tính Option B

| Component | /tháng |
|---|---|
| Vercel Hobby / Pro | $0 / $20 |
| RDS db.t3.micro | ~$15 |
| ECS Fargate 0.25 vCPU | ~$10-15 |
| ElastiCache t3.micro | ~$13 |
| ALB | ~$16 |
| S3 + CloudFront | ~$5-10 |
| **Tổng** | **~$60-90** |

---

## Checklist go-live chung (cả 2 options)

### Bảo mật — bắt buộc trước khi mở public

- [ ] `JWT_SECRET` + `JWT_REFRESH_SECRET` là chuỗi ngẫu nhiên ≥32 bytes, khác nhau,
      khác hoàn toàn giá trị dev (`dev-secret` trong code).
- [ ] `CORS_ORIGIN` chỉ chứa domain prod (`https://minhtien.vn,...`), không còn localhost.
- [ ] Đổi mật khẩu admin seed (`admin@minhtien.vn / admin123`) ngay sau seed;
      xoá tài khoản demo/customer mẫu khỏi DB prod.
- [ ] `POSTGRES_PASSWORD` mạnh; DB không public internet (Option A: không publish
      port 5432; Option B: RDS `--no-publicly-accessible`).
- [ ] Rate limit đang bật: API đã gắn sẵn `generalLimiter` (200 req/15phút/IP),
      `loginLimiter` (5 lần/15phút), `registerLimiter` (3/giờ) — không tắt ở prod.
- [ ] VNPay/MoMo chuyển endpoint + credentials **production** (không còn sandbox/test).
- [ ] GHN dùng API prod (`online-gateway.ghn.vn`), token + shop id thật.
- [ ] File `.env.production` chmod 600, không commit git.

### Dữ liệu & vận hành

- [ ] Đã chạy `prisma migrate deploy` thành công trên DB prod.
- [ ] Đã seed dữ liệu tối thiểu (admin, danh mục, size guide...) — không seed demo.
- [ ] Đã sync Meilisearch (`search:sync-products`).
- [ ] Backup Postgres tự động (Option A: cron pg_dump mục A.8;
      Option B: bật automated backup RDS, retention ≥7 ngày).
- [ ] Upload ảnh: đã cấu hình S3 hoặc Cloudinary (không phụ thuộc local disk lâu dài).

### Quan sát được (observability)

- [ ] Điền `SENTRY_DSN` — API đã tích hợp `@sentry/node`, chỉ cần DSN là có
      error tracking + trace (sample 10%).
- [ ] Option A: log tập trung qua `docker compose logs`; đặt cảnh báo disk >80%.
- [ ] Option B: CloudWatch alarms CPU >80%, Memory >80%, 5XX >1%.

### Kiểm thử sau deploy

- [ ] `GET https://api.minhtien.vn/health` → `{"api":"ok","database":"ok","redis":"ok",...}`
- [ ] `https://minhtien.vn` load OK, không lỗi console nghiêm trọng.
- [ ] Login admin → vào `/admin` thấy dashboard.
- [ ] Đặt 1 đơn end-to-end (COD) thành công.
- [ ] Test thanh toán VNPay/MoMo (sandbox trước, prod sau).
- [ ] `https://minhtien.vn/sitemap.xml` và `/robots.txt` accessible.
- [ ] Lighthouse trang chủ >90 (Performance + SEO) — mục tiêu, không chặn go-live.

---

## Phụ lục: Lỗi thường gặp

| Triệu chứng | Nguyên nhân thường gặp | Cách xử |
|---|---|---|
| api container restart loop | Thiếu `DATABASE_URL` / DB chưa healthy | `docker compose logs api`; kiểm tra `.env.production` |
| `/health` trả 503, `database: error` | Sai `POSTGRES_PASSWORD` hoặc postgres chưa sẵn sàng | Đợi 1-2 phút; kiểm tra `docker compose ps` |
| Web hiển thị nhưng không load sản phẩm | `NEXT_PUBLIC_API_URL` sai lúc build | Sửa `.env.production` rồi **rebuild web** (biến bake lúc build) |
| Next build fail `fetch failed` / sitemap rỗng | API chưa chạy lúc build web | Không chặn build (code đã try/catch); trang ISR sẽ tự điền khi API lên |
| VNPay callback không tới | `VNPAY_RETURN_URL`/IPN vẫn localhost | Đổi sang domain prod + rebuild nếu là biến web |
| ECS task dừng ngay (STOPPED) | Thiếu Secrets Manager key hoặc sai ARNs | Kiểm tra CloudWatch `/ecs/mtf-api`; đối chiếu bảng B.3 |
| CI migrate fail `Can't reach database` | RDS private, runner GitHub không tới được | Dùng 1 trong 3 cách ở B.5 |
