# ETERIS NODE · Product design brief

[Download the 3D files only](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE-3D.zip) · [Download the full prototype kit](https://raw.githubusercontent.com/mariusasmantavicius-commits/eteris-web/main/ETERIS-NODE.zip) · [Exhibition plan](ROADMAP.md)

**One body, interchangeable mounts, only the instruments the site needs.** The exhibition object is an unpowered 1:1 study of form, fit and assembly. The drawings in the downloads document an earlier mechanical iteration. The centenary design and additional mounts described here are still to be developed.

## Open the existing model

Save the ZIP and extract it first. If GitHub shows a binary file page, choose Download raw file. In the full kit, open Hardware. In the small download, open the matching folder directly.

- To inspect the body in a CAD application such as Shapr3D, import `Standard/FIELD-Standard.step`. For the assembly with a horizontal rail mount, import `Mount/rail.step` instead.
- To prepare a print, open `Standard/base.stl`, `Standard/rim.stl`, `Standard/tag.stl` and one matching Mount STL in a slicer. Use millimetres. Check scale and orientation before printing.
- Field is the earlier frame and Dock is its mounting interface. The separate repository file `eteris-node.scad` explores a different carrier. Do not mix parts between these systems without verifying fit.

## Interpret Kaunas modernism

The centenary of Lithuanian radio is the starting point. In 1926 a single station in Kaunas sent voices across borders. In ETERIS, people in many places would listen, compare and share what they notice in the air. Our reading of freedom connects the ability to exchange knowledge with a question about how freely other species can move through cities.

Study an interwar radio receiver alongside a Kaunas building from the workshop. Record the object, designer if known, date, image source and the specific detail that informs each decision. **Interpret the principles.** Test the rhythm of a speaker grille as a pattern of openings, a horizontal window band as a cover joint, and a curved corner as a transition between the casing and its mount. Keep only features that serve a purpose. These are design hypotheses, not a reconstruction of a historic object.

Print small interchangeable colour samples before making another full body. Try warm off-white, stone grey and muted green against light plaster, masonry and painted metal. Photograph each at arm’s length and from across the room. Select the least intrusive finish that keeps service marks legible. Test finish-related heating and sensor bias later.

## One enclosure on different surfaces

| Host | Existing files | Question for the next physical test |
| --- | --- | --- |
| Flat support | Mount/flat | Can a removable backplate sit evenly while leaving the cover accessible? Compare facade samples. |
| Horizontal railing | Mount/rail | Does a detachable saddle resist rotation on a display rail without scratching it? |
| Vertical post | Mount/post | Can the same body stay oriented while the rear attachment changes? |
| Building corner | Proposed | Can a corner adapter clear both faces and preserve access to the cable route? |
| Roof parapet | Proposed | Can the body be serviced from a safe position? Use a tabletop section only. |

Use a supervised bench rig. Existing parts may require separate fasteners. If the exhibition must use printed parts alone, prototype a removable demonstration joint or display the pieces apart. These parts have no verified outdoor load or weather rating. Actual sites require owner approval and professional review of the support, waterproofing, electrical safety, wind and fall risk.

## Exhibition and field requirements

**Gallery.** Use 3D-printed parts and colour samples. No electronics, batteries, indicator lights or powered cables inside the model. Show the planned connector and cable path through the geometry. Visitors can change a cover or try a mount. The separate touchscreen demonstrates the data experience. Label simulated readings clearly.

**Future working station.** Check existing sources before specifying hardware. Prefer an approved nearby electrical outlet and an appropriate protected low-voltage supply matched to the chosen modules. Plan a replaceable connector, strain relief, drainage and maintenance access. Avoid tapping street infrastructure. Minimise component count and energy use while preserving the required observation schedule. Measure standby, sensing, audio processing and transmission separately. Record peak power, average watts, daily watt-hours and data gaps.

**Optional solar study.** Consider photovoltaics only where useful. Compare worst-season solar exposure, shading, conversion losses, battery capacity, replacement needs and mounting area against measured daily demand. Test continuity through poor weather. Retain the plug-in design if solar would compromise coverage or add disproportionate material.

## Research and evidence to collect

- [Kaunas Regional State Archives](https://kaunas.archyvai.lrv.lt/lt/naujienos/lietuvos-radijui-100-50P/) and [Kaunas City Museum](https://kaunomuziejus.lt/visi-renginiai/paroda-alio-alio-kalba-kaunas/) document the broadcast anniversary. [UNESCO](https://whc.unesco.org/en/list/1661/) provides architectural context. Select and credit a specific receiver and building before freezing the form.
- Compare [Smart Citizen modular stations](https://docs.smartcitizen.me/hardware/stations/) and [RAK outdoor enclosures](https://docs.rakwireless.com/product-categories/wisblock/rakbox-uo100x75x38/installation-guide/) with an actual public-space installation. Record the host surface, fixing method, access, maintenance and limitations. Ask an installer what failed in use.
- Use [Smart Citizen solar guidance](https://docs.smartcitizen.me/hardware/addons/solar-panel/) to frame an energy study. Its panel example is specific to its device and site.
- For the report, pair each reference with a design decision and a photo of the physical test. State which interfaces were printed, which were tested and which remain sketches.
