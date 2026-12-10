import React from 'react';
// import ModalCrudCalendar from '../modal/crud/calendar';

export default async function LayoutPave({ children }: { children: React.ReactNode }) {
  return (
    <>
      <>{children}</>

      {/* <ModalCrudCalendar /> */}
    </>
  );
}
