import { Link } from 'react-router-dom';
import { useGet } from '../../api/hooks';
import { Card, Empty, Page, Q } from '../../components/ui';
import OrderForm from '../orders/OrderForm';

export default function Cart() {
  const q = useGet('/cart');
  return <Q q={q}>{(c) => c.items.length ? <OrderForm key={c.items.length} fromCart={c.items} /> : <Page title="Giỏ hàng"><Card><Empty icon="cart">Giỏ hàng trống<Link className="btn btn-p" to="/catalog">Xem sản phẩm</Link></Empty></Card></Page>}</Q>;
}
