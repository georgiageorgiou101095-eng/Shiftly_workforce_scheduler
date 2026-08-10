CREATE INDEX `idx_shifts_member_day` ON `shifts` (`member_id`,`day_index`);--> statement-breakpoint
CREATE INDEX `idx_requests_status` ON `time_off_requests` (`status`);