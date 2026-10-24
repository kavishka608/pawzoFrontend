import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui';
import { FormModal } from '@/components/forms/FormModal';
import { orderService } from '@/services/commerceService';
import { useAuth } from '@/context/AuthContext';
import { formatMoney } from '@/utils/format';

/** Sends an order request (POST /api/marketplace-orders) for a product or pet-sale listing. */
export function OrderButton({ type, item, maxQuantity, disabled, label = 'Request to buy', className }) {
  const { isAuthenticated, isVerified, user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const isOwn = user && Number(item.user_id) === Number(user.id);

  if (!isAuthenticated) {
    return (
      <Button as={Link} to={`/login?next=${encodeURIComponent(window.location.pathname)}`} icon={ShoppingCart} className={className}>
        Sign in to buy
      </Button>
    );
  }
  if (isOwn) return null;

  const single = type === 'pet-sale';
  return (
    <>
      <Button icon={ShoppingCart} onClick={() => setOpen(true)} disabled={disabled || !isVerified} className={className}>
        {label}
      </Button>
      <FormModal
        open={open}
        onClose={() => setOpen(false)}
        title="Send an order request"
        description="The seller confirms availability before anything is charged."
        size="md"
        columns={1}
        initialValues={{ quantity: 1, message: '' }}
        submitLabel="Send request"
        fields={[
          ...(single
            ? []
            : [
                {
                  name: 'quantity',
                  label: 'Quantity',
                  type: 'number',
                  required: true,
                  min: 1,
                  max: Math.min(maxQuantity || 10000, 10000),
                  hint: maxQuantity !== undefined ? `${maxQuantity} in stock · ${formatMoney(item.price)} each` : undefined,
                },
              ]),
          { name: 'message', label: 'Message to seller', type: 'textarea', maxLength: 2000, rows: 3 },
        ]}
        onSubmit={async (v) => {
          await orderService.create({ type, id: item.id, quantity: single ? 1 : Number(v.quantity), message: v.message || null });
          toast.success('Order request sent.');
          navigate('/orders');
        }}
      />
    </>
  );
}
