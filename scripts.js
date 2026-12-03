console.log(" EcoSort AI Started!");
const wasteImage=
document.getElementById ("wasteImage");

const preview =
document.getElementById("preview");

const scanBtn=
document.getElementById("scanBtn");

const result=
document.getElementById("result");

const guidance=
document.getElementById("disposal-guidance");

// NEW STEP 1: load the AI model (MobileNet) when the page opens
let model = null;
result.textContent = " Loading AI model, please wait...";
mobilenet.load().then(function(loadedModel){
    model = loadedModel;
    result.textContent = " AI model ready. Choose a picture.";
    console.log("Model loaded");
}).catch(function(){
    result.textContent = " Model could not load. Check internet and refresh.";
});

// NEW STEP 2: words the model may say, linked to your 5 waste types
const keywords = {
    organic: ["banana","orange","lemon","strawberry","pineapple","pomegranate","fig","jackfruit",
              "custard apple","granny smith","broccoli","cauliflower","cucumber","bell pepper",
              "mushroom","corn","zucchini","squash","artichoke","cabbage","pizza","bagel",
              "pretzel","cheeseburger","hotdog","mashed potato","french loaf","burrito","dough"],
    Glass:   ["beer bottle","wine bottle","beer glass","goblet","wine glass","vase","perfume","red wine"],
    plastic: ["pop bottle","soda bottle","water bottle","water jug","pill bottle","plastic bag",
              "bucket","lotion","soap dispenser","sunscreen","shampoo","measuring cup"],
    paper:   ["carton","envelope","paper towel","toilet tissue","book jacket","comic book","binder",
              "menu","packet","pencil box","crate"],
    Metal:   ["can opener","frying pan","wok","caldron","ladle","nail","screw","safety pin","padlock","chain"]
};

// NEW STEP 3: look at the AI guesses and find the waste type
function findType(predictions){
    for (let i = 0; i < predictions.length; i++){
        if (predictions[i].probability < 0.08){
            continue;
        }
        const label = predictions[i].className.toLowerCase();
        for (const type in keywords){
            for (let j = 0; j < keywords[type].length; j++){
                if (label.includes(keywords[type][j])){
                    return { type: type, name: predictions[i].className.split(",")[0] };
                }
            }
        }
    }
    return { type: "unknown", name: predictions[0].className.split(",")[0] };
}

console.log(" Image upload conected");
wasteImage.addEventListener("change",
    function(){
        const file = wasteImage.files[0];

        if (file){
            alert("Image detected!")
            preview.src= URL.createObjectURL(file);
            preview.style.display="block";
        }

});
scanBtn.addEventListener("click",function(){
    if (!wasteImage.files[0]){
        result.textContent=" choose one picture.";
        return;
    }

    if (!model){
        result.textContent=" AI model is still loading, wait a few seconds.";
        return;
    }

    result.textContent=" Scanning...";

    // NEW STEP 4: AI looks at the picture (this replaces the random pick)
    model.classify(preview, 5).then(function(predictions){
        const found = findType(predictions);
        const pick = found.type;

        if (pick === "unknown"){
            result.textContent = " Could not match a waste type (AI sees: " + found.name + "). Try another photo.";
        } else {
            result.textContent = " Detected waste type: " + pick + " (AI sees: " + found.name + ")";
        }

        if (pick==="plastic"){
            guidance.textContent=" Recycle in a plastic bin.";
        }
        else if (pick==="paper"){
            guidance.textContent=" put in paper recycling bin.";
        }
        else if(pick==="Metal"){
            guidance.textContent="Use a Metal recycling bin.";
        }
        else if( pick==="organic"){
            guidance.textContent="Use organic waste for composting.";
        }
        else if (pick==="Glass"){
            guidance.textContent=" use a glass recycling bin.";
        }
        else {
            guidance.textContent=" Check if it is recyclable, otherwise use the general waste bin.";
        }
    });
});
