import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentMethod, Prisma } from '@prisma/client';
import { toDecimal } from '../common/decimal.util';
import { SalePaymentDto } from './dto/sale-payment.dto';

export interface PreparedPayment {
  method: PaymentMethod;
  amount: Prisma.Decimal;
  tendered?: Prisma.Decimal;
  change?: Prisma.Decimal;
  cardRef?: string;
  externalAuthorized?: boolean;
}

@Injectable()
export class PaymentsService {
  preparePayments(payments: SalePaymentDto[], grandTotal: Prisma.Decimal): {
    payments: PreparedPayment[];
    paidTotal: Prisma.Decimal;
    changeDue: Prisma.Decimal;
  } {
    if (!payments.length) {
      throw new BadRequestException('At least one payment is required.');
    }

    let paidTotal = new Prisma.Decimal(0);
    let changeDue = new Prisma.Decimal(0);
    const prepared = payments.map((payment) => {
      const amount = toDecimal(payment.amount, 'amount');

      if (amount.lte(0)) {
        throw new BadRequestException('Payment amount must be greater than zero.');
      }

      const tendered = payment.tendered ? toDecimal(payment.tendered, 'tendered') : undefined;
      const change = tendered ? tendered.minus(amount) : undefined;

      if (change && change.lt(0)) {
        throw new BadRequestException('Payment tendered amount cannot be less than amount.');
      }

      paidTotal = paidTotal.plus(amount);
      changeDue = change ? changeDue.plus(change) : changeDue;

      return {
        method: payment.method,
        amount,
        tendered,
        change,
        cardRef: payment.cardRef?.trim(),
        externalAuthorized: payment.externalAuthorized,
      };
    });

    if (!paidTotal.equals(grandTotal)) {
      throw new BadRequestException('Payment total must equal the sale grand total.');
    }

    return { payments: prepared, paidTotal, changeDue };
  }
}
