import { Button, type ButtonProps } from '@/shared/ui/button'

export function IconButton(props: ButtonProps) {
  return <Button size="icon" variant="secondary" {...props} />
}
