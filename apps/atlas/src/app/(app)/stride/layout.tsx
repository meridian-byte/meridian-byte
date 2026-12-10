import React from 'react';
import ModalCrudTaskList from '@atlas/ui/modal/crud/task-list';

export default async function LayoutStride({ children }: { children: React.ReactNode }) {
  return (
    <>
      <>{children}</>

      <ModalCrudTaskList />
    </>
  );
}
