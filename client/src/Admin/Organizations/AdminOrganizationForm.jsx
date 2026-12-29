import { useEffect } from 'react';
import { Alert, Button, Fieldset, Group, Stack, TextInput } from '@mantine/core';
import { useForm, isNotEmpty } from '@mantine/form';

import PhotoInput from 'src/Components/PhotoInput';

function AdminOrganizationForm ({ data, onSubmitMutation, onCancel }) {
  const form = useForm({
    mode: 'uncontrolled',
    initialValues: {
      name: data?.name ?? '',
      slug: data?.slug ?? '',
      logo: data?.logo ?? '',
      logoUrl: data?.logoUrl ?? '',
      metadata: data?.metadata
    },
    validate: {
      name: isNotEmpty('Name is required.'),
      slug: isNotEmpty('Slug is required.'),
    },
  });

  useEffect(() => {
    if (data) {
      form.initialize(data);
    }
  }, [data]);

  function onSubmit (values) {
    onSubmitMutation.mutateAsync({
      ...values,
      metadata: values.metadata ?? undefined // Better Auth does not accept null for metadata
    }, {
      onError: (errors) => form.setErrors(errors)
    });
  }

  return (
    <form onSubmit={form.onSubmit(onSubmit)}>
      <Fieldset disabled={onSubmitMutation.isLoading}>
        <Stack>
          {form.errors?._form && <Alert color='red'>{form.errors._form}</Alert>}
          <TextInput
            {...form.getInputProps('name')}
            key={form.key('name')}
            label='Name'
          />
          <TextInput
            {...form.getInputProps('slug')}
            key={form.key('slug')}
            label='Slug'
          />
          <PhotoInput
            {...form.getInputProps('logo')}
            label='Logo'
            valueUrl={form.getValues().logoUrl}
          />
          <Group>
            <Button disabled={onSubmitMutation.isPending} type='submit'>Submit</Button>
            {onCancel && <Button variant='light' onClick={onCancel}>Cancel</Button>}
          </Group>
        </Stack>
      </Fieldset>
    </form>
  );
}

export default AdminOrganizationForm;
