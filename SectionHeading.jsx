import React from 'react'

export default function SectionHeading({id, number, label, title, children}) {
  const words = title.split(' ')
  return <div className="section-head">
    <div className="label">{number} / {label}</div>
    <h2 id={id} aria-label={label + ' / ' + title}>
      {words.map((word,index) => <React.Fragment key={word}>
        {index > 0 && ' '}
        <span className="title-word">{word}{index === words.length - 1 && <em>.</em>}</span>
      </React.Fragment>)}
    </h2>
    {children}
  </div>
}
