"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

function Tabs(props: TabsPrimitive.Root.Props) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />
}

function TabsList(props: TabsPrimitive.List.Props) {
  return <TabsPrimitive.List data-slot="tabs-list" {...props} />
}

function TabsTrigger(props: TabsPrimitive.Tab.Props) {
  return <TabsPrimitive.Tab data-slot="tabs-trigger" {...props} />
}

/** A panel that stays drawn while another tab is chosen, so the two can
 * crossfade. `inert` takes it out of reach in the meantime, in place of the
 * `hidden` attribute, which would remove it from the page at once. */
function TabsLayer(props: Omit<TabsPrimitive.Panel.Props, "render" | "keepMounted">) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-layer"
      keepMounted
      render={(panelProps, { hidden }) => <div {...panelProps} hidden={undefined} inert={hidden} />}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsLayer }
