// ETERIS Node v1.0 — interchangeability and maintenance mock-up
// Units mm. Prototype only; not a certified outdoor or load-bearing mount.
// SCK documented envelope 120×120×55 mm; TESS-W 87×75×45 mm.
// Carrier dimensions and mechanical interfaces are original PROPOSED design.
// part options: backplate, sck_carrier, tess_carrier, sck_dummy, tess_dummy, assembly

part="assembly";
$fn=36;
rail_gap=143.2; plate_w=160; plate_h=172; plate_t=5;
car_w=142; car_h=150; car_t=4;
module rounded_box(w,h,z,r=3) {
 linear_extrude(z) offset(r=r) square([w-2*r,h-2*r],center=true);
}
module capsule(w,h,z) { linear_extrude(z) hull(){translate([0,(h-w)/2]) circle(d=w); translate([0,-(h-w)/2])circle(d=w);} }
module backplate(){
 difference(){
 rounded_box(plate_w,plate_h,plate_t,4);
 // MOUNTING CONCEPT: generic slots, no fasteners specified; not validated for outdoor load.
 for(x=[-53,53]) for(y=[-65,65]) translate([x,y,-.1]) capsule(7,15,plate_t+.2);
 }
 for(s=[-1,1]){
 translate([s*(rail_gap/2+4),5,plate_t+4.7]) cube([8,162,9.4],center=true);
 translate([s*(rail_gap/2+1.5),5,plate_t+7.6]) cube([13,162,3.8],center=true);
 }
 // bottom end stop; carrier rests against it. Not a positive safety lock.
 translate([0,-79,plate_t+2.5]) cube([134,6,5],center=true);
}
module carrier(w,h){
 difference(){
 union(){
 rounded_box(car_w,car_h,car_t,3);
 // four locating corners, thin and open so commercial sensor housing is preserved.
 for(x=[-1,1]) for(y=[-1,1]){
 translate([x*(w/2+2.4),y*(h/2-7),car_t+4]) cube([3.2,14,8],center=true);
 translate([x*(w/2-7),y*(h/2+2.4),car_t+4]) cube([14,3.2,8],center=true);
 }
 }
 // Strap guidance: use straps only where manufacturer confirms no ports are obstructed.
 // Slots run only in central free field, not in rail bearing edges.
 for (x=[-1,1]) for(y=[-24,24]) translate([x*(w/2+5),y,-.1]) capsule(4,14,car_t+.2);
 // cable access opening; illustrative, position subject to real device inspection.
 translate([0,0,-.1]) rounded_box(34,24,car_t+.2,3);
 }
}
module dummy(w,h,d){
 difference(){
 rounded_box(w,h,d,4);
 translate([0,0,-.1]) rounded_box(w-5,h-5,d-2.5,2);
 }
}
module assembly(w,h,d){
 color("#bac3c2") backplate();
 translate([0,-1,5.5]) color("#315d55") carrier(w,h);
 translate([0,-1,9.5]) color("#efede3") dummy(w,h,d);
}
if(part=="backplate") backplate();
if(part=="sck_carrier") carrier(120,120);
if(part=="tess_carrier") carrier(87,75);
if(part=="sck_dummy") dummy(120,120,55);
if(part=="tess_dummy") dummy(87,75,45);
if(part=="assembly") assembly(120,120,55);
