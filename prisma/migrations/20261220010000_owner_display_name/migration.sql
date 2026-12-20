-- Update placeholder Owner/Admin display name to Robertus Agung Pradana (keeps login email & password unchanged)
UPDATE "User"
SET "fullName" = 'Robertus Agung Pradana',
    "updatedAt" = NOW()
WHERE (
  "id" IN (
    SELECT ur."userId"
    FROM "UserRole" ur
    INNER JOIN "Role" r ON r."id" = ur."roleId"
    WHERE r."code" = 'PLATFORM_ADMIN'
  )
  OR LOWER("email") LIKE 'admin%'
  OR LOWER("email") LIKE 'owner%'
)
AND (
  LOWER("fullName") LIKE '%admin%'
  OR LOWER("fullName") LIKE '%owner%'
);
