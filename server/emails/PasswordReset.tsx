import { Button, Heading, Section, Text } from 'react-email';
import EmailLayout from './EmailLayout.tsx';

interface PasswordResetProps {
  url: string;
  siteTitle: string;
  siteUrl: string;
}

function PasswordReset ({ url, siteTitle, siteUrl }: PasswordResetProps) {
  return (
    <EmailLayout preview='Reset your password' siteTitle={siteTitle} siteUrl={siteUrl}>
      <Section className='mb-3'>
        <Heading as='h1' className='font-28 text-fg m-0 font-sans'>
          Reset your password
        </Heading>
      </Section>
      <Text className='font-16 text-fg-2 mx-auto mt-0 mb-8 max-w-[380px] text-center font-sans'>
        Someone has requested a link to change your password, and you
        can do this through the link below.
      </Text>
      <Section className='mb-6 text-center'>
        <Button
          href={url}
          className='bg-fg font-16 text-fg-inverted inline-block rounded-lg px-7 py-4 text-center font-sans leading-6'
        >
          <span data-skip-in-text='true'>Change password</span>
        </Button>
      </Section>

      <Text className='font-13 text-fg-3 mx-auto mt-8 mb-0 max-w-[400px] text-center font-sans'>
        If you didn&apos;t request this, please ignore this email.
        Your password won&apos;t change until you access the link
        above and create a new one.
      </Text>
    </EmailLayout>
  );
}

PasswordReset.PreviewProps = {
  url: 'https://preview.site/passwords/reset/token',
  siteTitle: 'Preview Site Title',
  siteUrl: 'https://preview.site'
};

PasswordReset.getSubject = () => {
  return 'Reset your password';
};

export default PasswordReset;
