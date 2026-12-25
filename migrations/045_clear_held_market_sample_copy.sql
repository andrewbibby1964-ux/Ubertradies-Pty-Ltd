-- Remove leftover phased-launch wording from labelled sample bios.
-- Live trading is open worldwide, so sample listings must not say a market is held.
-- Existing records are preserved. The update is idempotent.

update tradie_profiles
set bio = trim(replace(replace(bio, ' This market stays held until its launch phase opens.', ''), 'This market stays held until its launch phase opens.', ''))
where bio like '%This market stays held until its launch phase opens.%';
