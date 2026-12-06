-- PF-02: create the 3 DEV databases on the local SQL Server 2017 instance (15 §11: one DB per system).
-- Idempotent: only creates a database that does not exist. Never alters or drops an existing one
-- (PickleCup may already hold A-PC's dev data). Schemas and tables are created by each system's own
-- migration script, not here.
-- Run: sqlcmd -S localhost -E -C -b -i local/sql/create-databases.sql   (or local/init-db.ps1)
SET NOCOUNT ON;

DECLARE @names TABLE (Name sysname PRIMARY KEY);
INSERT INTO @names (Name) VALUES (N'PickleCup'), (N'BillingCentre'), (N'SalesManagement');

DECLARE @name sysname, @sql nvarchar(max);
DECLARE c CURSOR LOCAL FAST_FORWARD FOR SELECT Name FROM @names;
OPEN c;
FETCH NEXT FROM c INTO @name;
WHILE @@FETCH_STATUS = 0
BEGIN
    IF DB_ID(@name) IS NULL
    BEGIN
        SET @sql = N'CREATE DATABASE ' + QUOTENAME(@name) + N';'
                 + N' ALTER DATABASE ' + QUOTENAME(@name) + N' SET COMPATIBILITY_LEVEL = 140;'
                 + N' ALTER DATABASE ' + QUOTENAME(@name) + N' SET RECOVERY SIMPLE;'
                 + N' ALTER DATABASE ' + QUOTENAME(@name) + N' SET READ_COMMITTED_SNAPSHOT ON;';
        EXEC (@sql);
        PRINT N'Created ' + @name;
    END
    ELSE
        PRINT N'Exists  ' + @name + N' (left unchanged)';
    FETCH NEXT FROM c INTO @name;
END
CLOSE c;
DEALLOCATE c;

SELECT d.name AS [Database], d.compatibility_level AS [Compat], d.is_read_committed_snapshot_on AS [RCSI]
FROM sys.databases d JOIN @names n ON n.Name = d.name
ORDER BY d.name;
