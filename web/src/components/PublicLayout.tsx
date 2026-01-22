import React from 'react';
import { Outlet } from 'react-router-dom';
import PublicNavbar from './PublicNavbar';

/**
 * Layout pour les pages publiques avec navbar standard (fond blanc).
 * Pour les pages avec image de fond, utiliser PublicNavbar directement dans la page.
 */
export default function PublicLayout() {
  return (
    <>
      <PublicNavbar variant="default" />
      <Outlet />
    </>
  );
}
