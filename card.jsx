
export const Card = ({children, className=''}) => <div className={`card rounded-2xl p-0 ${className}`}>{children}</div>
export const CardHeader = ({children, className=''}) => <div className={`px-4 py-3 border-b ${className}`}>{children}</div>
export const CardTitle = ({children, className=''}) => <div className={`text-sm font-semibold ${className}`}>{children}</div>
export const CardContent = ({children, className=''}) => <div className={`p-4 ${className}`}>{children}</div>
