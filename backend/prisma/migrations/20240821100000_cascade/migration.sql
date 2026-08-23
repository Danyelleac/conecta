-- DropForeignKey
ALTER TABLE "Grupo" DROP CONSTRAINT "Grupo_criadorId_fkey";

-- AddForeignKey
ALTER TABLE "Grupo" ADD CONSTRAINT "Grupo_criadorId_fkey" FOREIGN KEY ("criadorId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
