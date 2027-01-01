-- An earlier draft of 056 marked existing ABNs and licences as checked. Providers could change those details after
-- "Compliance Checked" was set, so a database that ran the draft needs each one reviewed again.
update tradie_profiles
set abn_checked = false, licence_checked = false
where abn_checked or licence_checked;
