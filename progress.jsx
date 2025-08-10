
export const Progress = ({value=0}) => <div className="progress"><span style={{width: `${Math.min(100, Math.max(0, value))}%`}} /></div>
