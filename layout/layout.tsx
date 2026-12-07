'use client';

import React from 'react';
import { useCurrentUser } from '@/lib/auth/CurrentUserContext';
import { ChildContainerProps } from '@/types';
import ShopLayout from './ShopLayout';
import SidebarLayout from './SidebarLayout';

const Layout = ({ children }: ChildContainerProps) => {
    const { user, ready } = useCurrentUser();

    if (!ready) {
        return null;
    }

    if (!user || user.role === 'CLIENT') {
        return <ShopLayout>{children}</ShopLayout>;
    }
    return <SidebarLayout>{children}</SidebarLayout>;
};

export default Layout;