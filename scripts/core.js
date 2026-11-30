/* ILADEMO-01: independent sample; ES3-compatible shared input/layout logic. */
var Demo15 = (function () {
    var header = "id,name,price_yen,image";
    function fail(message) { throw new Error(message); }
    function parse(text) {
        text = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
        var lines = text.split("\n"), rows = [], seen = {}, i, c;
        if (lines[lines.length - 1] === "") lines.pop();
        if (lines.shift() !== header) fail("CSV header must be " + header);
        if (lines.length !== 15) fail("Exactly 15 products required");
        for (i = 0; i < lines.length; i++) {
            c = lines[i].split(",");
            if (c.length !== 4) fail("Exactly four unquoted fields required");
            if (!/^S[0-9]{2}$/.test(c[0]) || seen[c[0]]) fail("Invalid or duplicate id");
            if (!/^[A-Za-z][A-Za-z0-9 -]{0,19}$/.test(c[1])) fail("Name: 1-20 ASCII letters/digits/spaces/hyphens");
            if (!/^[1-9][0-9]{0,5}$/.test(c[2])) fail("Price: integer 1-999999");
            if (c[3] !== c[0] + ".png") fail("Image must be id.png; paths prohibited");
            seen[c[0]] = true;
            rows.push({id:c[0], name:c[1], price:c[2], image:c[3]});
        }
        return rows;
    }
    function box(index) {
        if (index < 0 || index > 14 || index !== Math.floor(index)) fail("Invalid slot");
        return {x:30+(index%3)*182, y:112+Math.floor(index/3)*136, w:170, h:124};
    }
    function fit(w,h,maxW,maxH) {
        if (!(w>0 && h>0 && maxW>0 && maxH>0)) fail("Invalid image size");
        var scale=Math.min(maxW/w,maxH/h);
        return {w:w*scale,h:h*scale};
    }
    return {parse:parse, box:box, fit:fit, width:595.276, height:841.89};
}());
if (typeof module !== "undefined") module.exports = Demo15;
