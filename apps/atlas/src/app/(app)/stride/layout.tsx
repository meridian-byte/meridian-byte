import React from 'react';
// import ModalCrudTaskList from '../modal/crud/task-list';
// import ModalCrudTask from '../modal/crud/task';

export default async function LayoutStride({ children }: { children: React.ReactNode }) {
  return (
    <>
      <>{children}</>

      {/* <ModalCrudTaskList /> */}
      {/* <ModalCrudTask /> */}
    </>
  );
}
