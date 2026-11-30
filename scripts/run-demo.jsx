#target illustrator
/* Independent 15-item local sample. Run via File > Scripts > Other Script. */
(function () {
    var root = File($.fileName).parent.parent;
    $.evalFile(new File(root.fsName + "/scripts/core.js"));
    var doc = null, run = null, ownsRun = false;
    function read(file) {
        file.encoding = "UTF-8";
        if (!file.open("r")) throw new Error("Cannot read " + file.name);
        var text = file.read(); file.close(); return text;
    }
    function writeNew(file, text) {
        if (file.exists) throw new Error("Refusing overwrite: " + file.name);
        file.encoding="UTF-8";
        if (!file.open("w")) throw new Error("Cannot write " + file.name);
        var written=file.write(text);
        var closed=file.close();
        if(!written || !closed) throw new Error("Write/close failed: " + file.name);
        if(read(file)!==text) throw new Error("Readback differs: " + file.name);
    }
    function rgb(r,g,b) { var c=new RGBColor(); c.red=r; c.green=g; c.blue=b; return c; }
    function rect(layer,x,y,w,h,color) {
        var p=layer.pathItems.rectangle(Demo15.height-y,x,w,h);
        p.filled=true; p.fillColor=color; p.stroked=false; return p;
    }
    function label(layer,name,text,x,y,size,font,color) {
        var t=layer.textFrames.add(); t.name=name; t.contents=text;
        t.position=[x,Demo15.height-y];
        t.textRange.characterAttributes.textFont=font;
        t.textRange.characterAttributes.size=size;
        t.textRange.characterAttributes.fillColor=color;
        return t;
    }
    try {
        // Only package-local inputs; preflight before creating documents.
        var products=Demo15.parse(read(new File(root.fsName+"/data/products.csv")));
        var images=[], i;
        for(i=0;i<products.length;i++) {
            var f=new File(root.fsName+"/assets/"+products[i].image);
            if(!f.exists) throw new Error("Missing image: "+products[i].image);
            images.push(f);
        }
        // Never open/modify another document; require a clean application session.
        if(app.documents.length!==0) throw new Error("Close all documents before this isolated demo.");
        var font=null, choices=["ArialMT","MyriadPro-Regular"], j;
        for(j=0;j<choices.length;j++) {
            try { font=app.textFonts.getByName(choices[j]); break; } catch(ignore) {}
        }
        if(!font) throw new Error("ArialMT or MyriadPro-Regular required. No fonts installed by this sample.");
        var parent=Folder.selectDialog("Choose a personal LOCAL output folder (not a workplace/network folder)");
        if(!parent) return;
        if(/^\\\\|^\/\//.test(parent.fsName)) throw new Error("Network output folder prohibited");
        run=new Folder(parent.fsName+"/ILA15-"+new Date().getTime());
        if(run.exists || !run.create()) throw new Error("Cannot create a fresh run folder");
        ownsRun=true;
        writeNew(new File(run.fsName+"/INCOMPLETE.txt"),"Not accepted. Inspect report and manual checklist.\n");
        doc=app.documents.add(DocumentColorSpace.RGB,Demo15.width,Demo15.height,1);
        doc.artboards[0].artboardRect=[0,Demo15.height,Demo15.width,0];
        var layer=doc.layers[0]; layer.name="Original demo template";
        var navy=rgb(25,45,60), teal=rgb(22,115,110);
        rect(layer,0,0,Demo15.width,Demo15.height,rgb(245,244,239));
        label(layer,"demo_heading","SMALL THINGS / STUDIO",30,30,22,font,navy);
        label(layer,"demo_note","FICTIONAL STATIONERY - 15 ORIGINAL GEOMETRIC DESIGNS",30,65,8,font,teal);
        label(layer,"demo_footer","INDEPENDENT SAMPLE / LOCAL VALIDATION REQUIRED",30,814,8,font,navy);
        var titles=[], prices=[], codes=[];
        for(i=0;i<15;i++) {
            var b=Demo15.box(i);
            rect(layer,b.x,b.y,b.w,b.h,rgb(255,255,255));
            titles.push(label(layer,"demo_title_"+i,"PRODUCT",b.x+10,b.y+82,10,font,navy));
            prices.push(label(layer,"demo_price_"+i,"JPY 000",b.x+10,b.y+101,10,font,teal));
            codes.push(label(layer,"demo_id_"+i,"S00",b.x+127,b.y+102,8,font,navy));
        }
        var options=new IllustratorSaveOptions(); options.pdfCompatible=true;
        var template=new File(run.fsName+"/blank-template.ai");
        if(template.exists) throw new Error("Template exists");
        doc.saveAs(template,options);
        var report=["Task: ILADEMO-01","Evidence: ACTUAL_ILLUSTRATOR_SCRIPT_CHECK",
            "Manual visual acceptance: PENDING","App version: "+app.version,"OS: "+$.os,
            "Font: "+font.name,"Artboards: "+doc.artboards.length,
            "Launch: File > Scripts > Other Script", "Output folder: "+run.fsName,
            "Input order: CSV row order; left-to-right then top-to-bottom"];
        for(i=0;i<15;i++) {
            var row=products[i], slot=Demo15.box(i);
            titles[i].contents=row.name; prices[i].contents="JPY "+row.price; codes[i].contents=row.id;
            if(titles[i].width>150 || prices[i].width>110 || codes[i].width>34)
                throw new Error("Text exceeds slot: "+row.id);
            var pic=doc.placedItems.add(); pic.file=images[i];
            var scaled=Demo15.fit(pic.width,pic.height,150,66);
            pic.width=scaled.w; pic.height=scaled.h;
            pic.position=[slot.x+(slot.w-scaled.w)/2,Demo15.height-slot.y-8];
            pic.embed(); // embed invalidates pic; do not use it afterwards.
            report.push(row.id+" | "+row.name+" | JPY "+row.price+" | "+row.image);
        }
        if(doc.artboards.length!==1 || doc.placedItems.length!==0 || doc.rasterItems.length!==15)
            throw new Error("One artboard and exactly 15 embedded raster images required");
        var output=new File(run.fsName+"/catalogue.ai");
        if(output.exists) throw new Error("Output exists");
        doc.saveAs(output,options);
        doc.close(SaveOptions.DONOTSAVECHANGES); doc=null;
        // Reopen the saved result, inspect persisted counts and exact text.
        doc=app.open(output);
        if(doc.artboards.length!==1 || doc.rasterItems.length!==15 || doc.placedItems.length!==0)
            throw new Error("Reopened output structure differs");
        for(i=0;i<15;i++) {
            if(doc.textFrames.getByName("demo_title_"+i).contents!==products[i].name ||
               doc.textFrames.getByName("demo_price_"+i).contents!=="JPY "+products[i].price ||
               doc.textFrames.getByName("demo_id_"+i).contents!==products[i].id)
                throw new Error("Reopened output text mismatch");
        }
        report.push("Reopen structural check: PASS","Visual/manual acceptance: PENDING");
        writeNew(new File(run.fsName+"/actual-report.txt"),report.join("\n")+"\n");
        var marker=new File(run.fsName+"/INCOMPLETE.txt");
        if(!marker.remove()) throw new Error("Could not clear INCOMPLETE marker");
        alert("Script checks passed; manual visual review still required.\n"+run.fsName);
        // Leave only the generated catalogue open for manual review.
    } catch(e) {
        if(doc) { try {doc.close(SaveOptions.DONOTSAVECHANGES);} catch(ignoreClose){} }
        if(ownsRun) { try {writeNew(new File(run.fsName+"/failure.txt"),String(e)+"\n");} catch(ignoreLog){} }
        alert("STOP: "+e.message+"\nPartial outputs are NOT accepted.");
    }
}());
