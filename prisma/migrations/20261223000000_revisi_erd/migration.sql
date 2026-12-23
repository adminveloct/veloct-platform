-- CreateEnum
CREATE TYPE "integration_job_status" AS ENUM ('pending', 'succeeded', 'failed');

-- AlterTable
ALTER TABLE "audit_log" ALTER COLUMN "entity_id" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "employee" ADD COLUMN     "deactivated_at" TIMESTAMPTZ(6),
ADD COLUMN     "deactivated_by" TEXT,
ADD COLUMN     "drive_folder_id" TEXT;

-- AlterTable
ALTER TABLE "leave_approval" ALTER COLUMN "approval_step_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "leave_request" ADD COLUMN     "attachment_drive_file_id" TEXT,
ADD COLUMN     "calendar_event_id" TEXT;

-- AlterTable
ALTER TABLE "user_role" DROP CONSTRAINT "user_role_pkey",
ADD COLUMN     "id" UUID NOT NULL DEFAULT gen_random_uuid(),
ADD CONSTRAINT "user_role_pkey" PRIMARY KEY ("id");

-- CreateTable
CREATE TABLE "notification" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "recipient_id" TEXT NOT NULL,
    "type" VARCHAR(60) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "link" TEXT,
    "read_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "integration_job" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "type" VARCHAR(60) NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "integration_job_status" NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "next_retry_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "integration_job_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notification_recipient_id_read_at_idx" ON "notification"("recipient_id", "read_at");

-- CreateIndex
CREATE INDEX "integration_job_status_next_retry_at_idx" ON "integration_job"("status", "next_retry_at");

-- CreateIndex
CREATE INDEX "attendance_correction_attendance_id_idx" ON "attendance_correction"("attendance_id");

-- CreateIndex
CREATE INDEX "audit_log_entity_type_entity_id_idx" ON "audit_log"("entity_type", "entity_id");

-- CreateIndex
CREATE INDEX "leave_approval_leave_request_id_idx" ON "leave_approval"("leave_request_id");

-- CreateIndex
CREATE INDEX "leave_request_employee_id_status_idx" ON "leave_request"("employee_id", "status");

-- CreateIndex
CREATE INDEX "user_role_role_id_idx" ON "user_role"("role_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_role_user_id_role_id_division_id_key" ON "user_role"("user_id", "role_id", "division_id") NULLS NOT DISTINCT;

-- AddForeignKey
ALTER TABLE "employee" ADD CONSTRAINT "employee_deactivated_by_fkey" FOREIGN KEY ("deactivated_by") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

