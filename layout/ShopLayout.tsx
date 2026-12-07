'use client';

import React from 'react';
import { classNames } from 'primereact/utils';
import { ChildContainerProps } from '@/types';
import AppConfig from './AppConfig';
import AppFooter from './AppFooter';
import ShopCategoryBar, { useShowCategoryBar } from './ShopCategoryBar';
import ShopTopbar from './ShopTopbar';

const ShopLayout = ({ children }: ChildContainerProps) => {
    const showCategoryBar = useShowCategoryBar();

    return (
        <div className={classNames('layout-wrapper shop-layout', { 'has-category-bar': showCategoryBar })}>
            <ShopTopbar />
            {showCategoryBar && <ShopCategoryBar />}
            <div className="shop-main-container">
                <main className="shop-main">{children}</main>
                <AppFooter />
            </div>
            <AppConfig />
        </div>
    );
};

export default ShopLayout;