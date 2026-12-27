import pageCss from './nstemi-v2.css?inline';
import { NstemiOrder } from './NstemiOrder.jsx';

export default function NstemiV2() {
  return <NstemiOrder variant="v2" pageCss={pageCss} />;
}
