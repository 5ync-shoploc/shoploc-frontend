'use client';

import React from 'react';
import { ChildContainerProps } from '@/types';
import AppConfig from './AppConfig';
import AppFooter from './AppFooter';
import ShopTopbar from './ShopTopbar';

const ShopLayout = ({ children }: ChildContainerProps) => {
    return (
        <div className="layout-wrapper shop-layout">
            <ShopTopbar />
            <div className="shop-main-container">
                <main className="shop-main">{children}</main>
                <AppFooter />
            </div>
            <AppConfig />
        </div>
    );
};

export default ShopLayout;