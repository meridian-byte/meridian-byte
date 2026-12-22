'use client';

import React from 'react';
import { Flex, Modal } from '@mantine/core';
import { Button, Group, TextInput } from '@mantine/core';
import { hasLength, useForm } from '@mantine/form';
import { LayoutModal } from '@repo/ui';
import { useStoreModal } from '@repo/store';
import { useCrudTaskLists } from '@atlas/hooks/crud/task-lists';

export default function TaskList() {
  const modalTasklist = useStoreModal((s) => s.modal?.taskList);
  const closeModalTaskList = useStoreModal((s) => s.closeModalTaskList);

  const handleClose = () => {
    closeModalTaskList();
  };

  return (
    <>
      <Modal opened={!!modalTasklist} onClose={handleClose}>
        <LayoutModal title="Edit Task List" onClose={handleClose}>
          <FormTaskList />
        </LayoutModal>
      </Modal>
    </>
  );
}

function FormTaskList() {
  const modalTasklist = useStoreModal((s) => s.modal?.taskList);
  const closeModalTaskList = useStoreModal((s) => s.closeModalTaskList);

  const { data, editTaskList, isEditingTaskList } = useCrudTaskLists();
  const taskList = data.find((di) => di.id == modalTasklist);

  const form = useForm({
    initialValues: {
      title: taskList?.title || '',
    },

    validate: {
      title: hasLength({ min: 2, max: 48 }, true),
    },
  });

  const handleSubmit = async (v: typeof form.values) => {
    if (!taskList) return;

    await editTaskList({
      id: taskList.id,
      updates: {
        title: v.title,
      },
    });

    closeModalTaskList();
  };

  return (
    <form onSubmit={form.onSubmit(async (values) => await handleSubmit(values))}>
      <TextInput
        withAsterisk
        aria-label="Title"
        placeholder="Title"
        data-autofocus
        key={form.key('title')}
        {...form.getInputProps('title')}
      />

      <Flex align={'center'} justify={{ base: 'center', md: 'flex-end' }} mt="md" gap={'md'}>
        <Button
          color="gray"
          variant="light"
          onClick={() => closeModalTaskList()}
          disabled={isEditingTaskList}
        >
          Cancel
        </Button>

        <Button type="submit" loading={isEditingTaskList}>
          Submit
        </Button>
      </Flex>
    </form>
  );
}
