-- Add health certificate URL columns to tables that don't have them yet

-- Add to lost_pets table
ALTER TABLE lost_pets 
ADD COLUMN IF NOT EXISTS health_report_url TEXT;

-- Add to found_pets table
ALTER TABLE found_pets 
ADD COLUMN IF NOT EXISTS health_report_url TEXT;

-- Add to hosting_pets table
ALTER TABLE hosting_pets 
ADD COLUMN IF NOT EXISTS health_report_url TEXT;

-- Note: pets_for_adoption already has health_report_url column