
export const Button = ({children, className='', variant='', ...props}) => {
  const v = variant==='secondary' ? 'btn-secondary' : variant==='outline' ? 'btn-outline' : 'btn-primary'
  return <button className={`btn ${v} ${className}`} {...props}>{children}</button>
}
