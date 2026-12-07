import React from 'react';
// import ModalCrudNote from '../modal/crud/note';

export default async function LayoutJot({ children }: { children: React.ReactNode }) {
  return (
    <>
      <>{children}</>

      {/* <ModalCrudNote /> */}
    </>
  );
}
