import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { assertGreaterThanZero, optionalDate, toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierInvoiceDto } from './dto/supplier-invoice.dto';

@Injectable()
export class SupplierInvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateSupplierInvoiceDto) {
    if (!dto.lines.length) throw new BadRequestException('At least one invoice line is required.');

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        await this.ensureSupplier(tx as Prisma.TransactionClient, tenantId, dto.supplierId);
        if (dto.purchaseOrderId) {
          await this.ensurePurchaseOrder(
            tx as Prisma.TransactionClient,
            tenantId,
            dto.purchaseOrderId,
            dto.supplierId,
          );
        }

        let amount = new Prisma.Decimal(0);
        const lines = [];
        for (const line of dto.lines) {
          if (line.productVariantId) {
            await this.ensureVariant(tx as Prisma.TransactionClient, tenantId, line.productVariantId);
          }
          const lineAmount = toDecimal(line.amount, 'amount');
          assertGreaterThanZero(lineAmount, 'amount');
          amount = amount.plus(lineAmount);
          lines.push({ ...line, amount: lineAmount });
        }

        return tx.supplierInvoice.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            supplierId: dto.supplierId,
            purchaseOrderId: dto.purchaseOrderId,
            amount,
            dueAt: optionalDate(dto.dueAt),
            lines: {
              create: lines.map((line) => ({
                tenantId,
                productVariantId: line.productVariantId,
                description: line.description?.trim(),
                amount: line.amount,
              })),
            },
          },
          include: this.includeRelations(),
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.supplierInvoice.findMany({
      where: { tenantId },
      include: this.includeRelations(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const invoice = await this.prisma.supplierInvoice.findFirst({
      where: { id, tenantId },
      include: this.includeRelations(),
    });
    if (!invoice) throw new NotFoundException('Supplier invoice not found.');
    return invoice;
  }

  private includeRelations() {
    return {
      supplier: true,
      purchaseOrder: true,
      lines: { include: { productVariant: true } },
    } satisfies Prisma.SupplierInvoiceInclude;
  }

  private async ensureSupplier(tx: Prisma.TransactionClient, tenantId: string, supplierId: string) {
    const supplier = await tx.supplier.findFirst({
      where: { id: supplierId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });
    if (!supplier) throw new NotFoundException('Supplier not found for this tenant.');
  }

  private async ensurePurchaseOrder(
    tx: Prisma.TransactionClient,
    tenantId: string,
    purchaseOrderId: string,
    supplierId: string,
  ) {
    const order = await tx.purchaseOrder.findFirst({
      where: { id: purchaseOrderId, tenantId, supplierId },
      select: { id: true },
    });
    if (!order) throw new NotFoundException('Purchase order not found for this supplier.');
  }

  private async ensureVariant(tx: Prisma.TransactionClient, tenantId: string, productVariantId: string) {
    const variant = await tx.productVariant.findFirst({
      where: { id: productVariantId, tenantId, deletedAt: null, product: { deletedAt: null } },
      select: { id: true },
    });
    if (!variant) throw new NotFoundException('Product variant not found for this tenant.');
  }
}
