import { Wrapper } from '@esm-front/shared-ui';
import { Fragment } from 'react';
import { MarketBreadcrumb } from './components/breadcrumb';
import { MarketTabs } from './tabs';

const MarketPage = () => {
	return (
		<Fragment>
			<div className="m-4">
				<MarketBreadcrumb />
			</div>
			<Wrapper>
				<MarketTabs />
			</Wrapper>
		</Fragment>
	);
};

export default MarketPage;
