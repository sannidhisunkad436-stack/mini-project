-- ============================================================================
-- ServiceMatch Phase 2 Database Migration (Non-Destructive)
-- Target Database: servicematch_db (PostgreSQL)
-- Safety: Uses only ALTER TABLE ... ADD COLUMN IF NOT EXISTS,
--         CREATE TABLE IF NOT EXISTS, CREATE INDEX IF NOT EXISTS,
--         and idempotent constraint/seed statements.
--         Never drops, recreates, or truncates existing tables or records.
-- ============================================================================

BEGIN;

-- 1. provider_profiles: add business_name and is_active
ALTER TABLE public.provider_profiles
    ADD COLUMN IF NOT EXISTS business_name VARCHAR(150);

ALTER TABLE public.provider_profiles
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- Backfill business_name from users.full_name for any existing rows where it is NULL
UPDATE public.provider_profiles p
SET business_name = u.full_name
FROM public.users u
WHERE p.user_id = u.user_id
  AND (p.business_name IS NULL OR BTRIM(p.business_name) = '');

-- 2. categories: add is_active for admin activate/deactivate
ALTER TABLE public.categories
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- 3. availability: add exact calendar date (YYYY-MM-DD) and time_slot (Morning/Afternoon/Evening)
--    while keeping day_of_week, start_time, and end_time constraints intact.
ALTER TABLE public.availability
    ADD COLUMN IF NOT EXISTS available_date DATE;

ALTER TABLE public.availability
    ADD COLUMN IF NOT EXISTS time_slot VARCHAR(20);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'availability_time_slot_check'
          AND conrelid = 'public.availability'::regclass
    ) THEN
        ALTER TABLE public.availability
            ADD CONSTRAINT availability_time_slot_check
            CHECK (time_slot IS NULL OR time_slot IN ('Morning', 'Afternoon', 'Evening'));
    END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_availability_provider_date_slot
    ON public.availability (provider_id, available_date, time_slot)
    WHERE available_date IS NOT NULL AND time_slot IS NOT NULL;

-- 4. service_requests: add preferred_time, service_mode, and description
ALTER TABLE public.service_requests
    ADD COLUMN IF NOT EXISTS preferred_time VARCHAR(20);

ALTER TABLE public.service_requests
    ADD COLUMN IF NOT EXISTS service_mode VARCHAR(20) NOT NULL DEFAULT 'On-site';

ALTER TABLE public.service_requests
    ADD COLUMN IF NOT EXISTS description TEXT;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'service_requests_preferred_time_check'
          AND conrelid = 'public.service_requests'::regclass
    ) THEN
        ALTER TABLE public.service_requests
            ADD CONSTRAINT service_requests_preferred_time_check
            CHECK (preferred_time IS NULL OR preferred_time IN ('Morning', 'Afternoon', 'Evening'));
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'service_requests_service_mode_check'
          AND conrelid = 'public.service_requests'::regclass
    ) THEN
        ALTER TABLE public.service_requests
            ADD CONSTRAINT service_requests_service_mode_check
            CHECK (service_mode IN ('On-site', 'Remote'));
    END IF;
END $$;

-- 5. admin_actions: add target column for structured activity log targets
ALTER TABLE public.admin_actions
    ADD COLUMN IF NOT EXISTS target VARCHAR(255);

-- 6. reports: create new persistent reports table linked to users, provider_profiles, and service_requests
CREATE TABLE IF NOT EXISTS public.reports (
    report_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    report_type  VARCHAR(20) NOT NULL,
    target_id    INTEGER NOT NULL,
    reporter_id  INTEGER NOT NULL,
    provider_id  INTEGER NULL,
    request_id   INTEGER NULL,
    reason       TEXT NOT NULL,
    status       VARCHAR(20) NOT NULL DEFAULT 'pending',
    resolved_by  INTEGER NULL,
    resolved_at  TIMESTAMP WITHOUT TIME ZONE NULL,
    created_at   TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT reports_type_check CHECK (report_type IN ('provider', 'review')),
    CONSTRAINT reports_status_check CHECK (status IN ('pending', 'dismissed', 'resolved')),
    CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES public.users(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_provider FOREIGN KEY (provider_id) REFERENCES public.provider_profiles(provider_id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_request FOREIGN KEY (request_id) REFERENCES public.service_requests(request_id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_resolved_by FOREIGN KEY (resolved_by) REFERENCES public.users(user_id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_reports_pending_duplicate
    ON public.reports (report_type, target_id, reporter_id, reason)
    WHERE status = 'pending';

-- 7. Seed the 5 default categories idempotently (only if not already present)
INSERT INTO public.categories (category_name, description, is_active)
VALUES
    ('Home Services', 'Plumbers, electricians, cleaners and other home maintenance professionals.', TRUE),
    ('Education', 'Tutors, coaching centres and learning professionals for all subjects.', TRUE),
    ('Creative Services', 'Photographers, graphic designers, illustrators and creative artists.', TRUE),
    ('Technical Services', 'IT support, laptop repair, software and networking professionals.', TRUE),
    ('Event Services', 'Event planners, decorators, caterers and coordinators.', TRUE)
ON CONFLICT (category_name) DO NOTHING;

COMMIT;
