'use client';

import React from 'react';
import { ChildContainerProps } from '@/types';
import SidebarLayout from './SidebarLayout';

const Layout = ({ children }: ChildContainerProps) => {
    return <SidebarLayout>{children}</SidebarLayout>;
};

export default Layout;