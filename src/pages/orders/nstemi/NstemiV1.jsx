import pageCss from './nstemi-v1.css?inline';
import { NstemiOrder } from './NstemiOrder.jsx';

export default function NstemiV1() {
  return <NstemiOrder variant="v1" pageCss={pageCss} />;
}
