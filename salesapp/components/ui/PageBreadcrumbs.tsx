"use client";

import {Breadcrumbs} from "@heroui/react";

export function PageBreadcrumbs({items}: {items: {label: string; href?: string}[]}) {
  return (
    <Breadcrumbs>
      {items.map((item) => (
        <Breadcrumbs.Item key={item.label} href={item.href}>
          {item.label}
        </Breadcrumbs.Item>
      ))}
    </Breadcrumbs>
  );
}
