declare module 'react-plotly.js' {
  import { Component } from 'react'
  import * as Plotly from 'plotly.js'

  interface PlotProps {
    data: Plotly.Data[]
    layout?: Partial<Plotly.Layout>
    config?: Partial<Plotly.Config>
    frames?: Plotly.Frame[]
    style?: React.CSSProperties
    className?: string
    useResizeHandler?: boolean
    onInitialized?: (figure: Readonly<Plotly.Figure>, graphDiv: Readonly<HTMLElement>) => void
    onUpdate?: (figure: Readonly<Plotly.Figure>, graphDiv: Readonly<HTMLElement>) => void
    onPurge?: (figure: Readonly<Plotly.Figure>, graphDiv: Readonly<HTMLElement>) => void
    onError?: (err: Error) => void
    onClick?: (event: Plotly.PlotMouseEvent) => void
    onHover?: (event: Plotly.PlotMouseEvent) => void
    onUnhover?: (event: Plotly.PlotMouseEvent) => void
    onSelected?: (event: Plotly.PlotSelectionEvent) => void
    onRelayout?: (event: Plotly.PlotRelayoutEvent) => void
    onRestyle?: (event: Plotly.PlotRestyleEvent) => void
    divId?: string
    revision?: number
    debug?: boolean
  }

  export default class Plot extends Component<PlotProps> {}
}
