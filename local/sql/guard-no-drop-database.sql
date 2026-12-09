-- DEV guard (owner rule 2026-12-10, PF-MSG-0035): nobody drops a shared DEV database.
-- A server DDL trigger rolls back DROP DATABASE (including "dotnet ef database drop" and
-- EnsureDeleted) for the shared databases below.
-- Tests or failed migrations must use a separate database with its own name
-- (e.g. BCxx_<random>, SalesManagement_Test, PickleCup_PC04_<date>).
-- Apply only with the owner's approval (server-level change). Needs sysadmin:
--   sqlcmd -S localhost,1433 -E -C -b -i local/sql/guard-no-drop-database.sql
-- Idempotent: run again after editing the list. ASCII only.
IF EXISTS (SELECT 1 FROM sys.server_triggers WHERE name = N'trg_DevNoDropSharedDatabase')
    DROP TRIGGER trg_DevNoDropSharedDatabase ON ALL SERVER;
GO
CREATE TRIGGER trg_DevNoDropSharedDatabase ON ALL SERVER FOR DROP_DATABASE
AS
BEGIN
    SET NOCOUNT ON;
    -- String parsing instead of EVENTDATA().value(): XML methods fail when the caller has
    -- QUOTED_IDENTIFIER OFF (sqlcmd default), which would block every DROP DATABASE.
    DECLARE @x nvarchar(max) = CONVERT(nvarchar(max), EVENTDATA());
    DECLARE @s int = CHARINDEX(N'<DatabaseName>', @x) + LEN(N'<DatabaseName>');
    DECLARE @e int = CHARINDEX(N'</DatabaseName>', @x);
    DECLARE @db sysname = CASE WHEN @e > @s THEN SUBSTRING(@x, @s, @e - @s) ELSE N'' END;
    IF @db IN (N'PickleCup', N'BillingCentre', N'SalesManagement', N'Prodev.PickleCup',
               N'PickleCupSecretVault', N'SharedSecretVault', N'DropGuard_SelfTest')
    BEGIN
        RAISERROR(N'DEV guard: DROP DATABASE [%s] is forbidden (owner rule 2026-12-10, PF-MSG-0035). Create a separate database with its own name for tests or failed migrations.', 16, 1, @db);
        ROLLBACK;
    END
END;
GO
-- Self-test (applied 2026-12-10): the empty database DropGuard_SelfTest is kept on purpose.
--   DROP DATABASE DropGuard_SelfTest;   -- must fail with "DEV guard", with QUOTED_IDENTIFIER ON or OFF
