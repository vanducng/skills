# AWS icon rules

From the AWS Architecture Icons deck and draw.io's aws4 library (see `sources.md`). The generator applies
them; this page is for reading or hand-editing a generated file.

## Icons

- Size 48 x 48 (direct shapes scaled to 48 on the long side, aspect fixed); never crop, rotate or recolour.
- Label below the icon, 12 pt, two lines at most: bold name, then one detail. No mid-word breaks.
- Two kinds of aws4 icon, and mixing them up is the most common broken-icon cause:
  - Service icons: `shape=mxgraph.aws4.resourceIcon;resIcon=mxgraph.aws4.<name>;strokeColor=#ffffff;` with
    the category fill (compute `#ED7100`, data `#C925D1`, networking `#8C4FFF`, security `#DD344C`,
    management and integration `#E7157B`, storage `#7AA116`).
  - Resource shapes (ALB, NAT gateway, role, users): `shape=mxgraph.aws4.<name>;strokeColor=none;`.
  - The validator fails on the wrong stroke (`E_ICON_STROKE`).
- Only names in `references/shapes.json` (checked against draw.io's shape index); add a name only after
  `scripts/catalog.py verify <search-index.json>` finds it.

## Groups

Nesting is AWS Cloud > Account > Region > VPC > Availability Zone > subnet > security group
(`E_NESTING` otherwise). Groups keep a 20 px buffer around their children and their library colours:

| Group | grIcon | Stroke / fill | Line |
|---|---|---|---|
| AWS Cloud | `group_aws_cloud_alt` | `#232F3E` / none | solid |
| Account | `group_account` | `#CD2264` / none | solid |
| Region | `group_region` | `#00A4A6` / none | dashed |
| VPC | `group_vpc2` | `#8C4FFF` / none | solid |
| Availability Zone | `group_availability_zone` | `#147EBA` / none | dashed |
| Public subnet | `group_security_group` + `grStroke=0` | `#7AA116` / `#F2F6E8` | solid |
| Private subnet | `group_security_group` + `grStroke=0` | `#00A4A6` / `#E6F6F7` | solid |
| Security group | `group_security_group` | `#DD3522` / none | solid |

## Arrows

- Orthogonal, open arrowhead, 2 px, rounded corners. `generate.py` routes every edge (`scripts/route.py`)
  and writes the route into the file: pinned `exitX/exitY/entryX/entryY` plus `<Array as="points">`, with
  `edgeStyle=none`, so draw.io draws exactly the checked path.
- A route leaves and enters through a side that faces the other end (never the side of a box whose other
  end lies wholly behind it), with a straight run of at least 20 px into the arrowhead. Icons with a label
  below are never entered from below.
- It keeps 10 px off every box that is not one of its ends, 4 px off icon labels, never crosses a
  container's title band, and enters only containers that hold one of its ends. Parallel edges keep 16 px
  apart; no two edges share a line; ports on one side are 16 px apart.
- One meaning per style on every page: solid request or data, dashed async or telemetry, dotted control or
  trust, red dashed denied. The legend lists the styles used on the page.
- Every edge has a label (protocol and port, or the verb), wrapped at 24 characters, on a white
  background, on the clearest stretch of its own edge, or just beside it when the line is shared.
- Numbered steps: black circles with bold white numbers, one size, on the edge just past its source,
  repeated in the legend in order. No badge or label covers a shape, an icon label, a title, a label or
  another badge.
- `validate.py` checks all of this from the file (`E_ROUTE`, `E_EDGE_THROUGH`, `E_EDGE_TITLE`,
  `E_EDGE_OVERLAP`, `E_ARROW_SIDE`, `E_ICON_LABEL`, `E_LABEL_OVERLAP`).
