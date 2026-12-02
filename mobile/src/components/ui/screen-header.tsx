import { Text } from './text';

/** The large title of a tab: says where you are. */
export function ScreenHeader({ title }: { readonly title: string }) {
  return (
    <Text variant="title" accessibilityRole="header">
      {title}
    </Text>
  );
}
