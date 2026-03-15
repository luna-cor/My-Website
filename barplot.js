const cars = d3.csv("cars.csv");

cars.then(function(data) {
    // Convert string values to numbers
    data.forEach(function(d) {
        d.price = +d.price;
    });

    // Define the dimensions and margins for the SVG
    const width = 800, height = 400;
    const margin = {top: 30, bottom: 50, left: 80, right: 50};

    // Create the SVG container
    const svg = d3.select("#chart")
        .append('svg')
        .attr("width", width)
        .attr("height", height)
        .style('background', '#e9f7f2');

        //.scaleBand() converts a set of ordinal values into ranges of numbers
    const x0 = d3.scaleBand()
      // ... is used to split a list to pass its individual values as parameters to a function
      // Set creates a set of unique values (so in this case is used to identify all the unique
      //  values in the body style column)   
      // => is used as like a shorthand for a function/conversion  
      .domain([...new Set(data.map(d => d["body-style"]))])
      .range([margin.left, width - margin.right]) //specifying the range the output can be in
      .padding(0.2); //specifying a gap between them 

      // same general idea, but for the second column
      // also instead of the full width of the plot space, it goes from 0 to the bandwidth of x1
    const x1 = d3.scaleBand()
      .domain([...new Set(data.map(d => d["drive-wheels"]))])
      .range([0, x0.bandwidth()])
      .padding(0.05);

      // scaling the y values (numeric to numeric) 
    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.price)])
      .range([height - margin.bottom, margin.top]);

      // assigning the distinct colors to each of the distinct drive-wheel values 
    const color = d3.scaleOrdinal()
      .domain([...new Set(data.map(d => d["drive-wheels"]))])
      .range(["#1f77b4", "#ff7f0e"]);    

    svg.append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x0))
      .selectAll("text")
      .style("text-anchor", "middle");

    svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y))
      .style("font-size", "12px");

  // Group container for bars
    const barGroups = svg.selectAll("bar")
      .data(data)
      .enter()
      .append("g")
      .attr("transform", d => `translate(${x0(d["body-style"])},0)`); 
      // I'm not fully sure I understand this, but I think it translates each general group
      // area based on x0 

    // creating a tooltip variable to render on mouseover 
    var tooltip = d3.select("#chart").append("text");

  // Draw bars
    barGroups.append("rect")
      //modifying the group area based on the drive-wheels to form the separate grouped columns
      .attr("x", d => x1(d["drive-wheels"])) 
      // transforming the y position (of the top of the rectangle) to the relevant height
      .attr("y", d => y(d.price))
      .attr("width", x1.bandwidth())
      // calculating the height so that it reaches from the top of the bar to the bottom axis 
      .attr("height", d => height - margin.bottom - y(d.price))
      .attr("fill", d => color(d["drive-wheels"]))
      .on("mouseover", function(event, d){   // adding the tooltip on mouseover
        //writing the text (rounded to 2 decimal places)
        tooltip.text(`$${Math.round(d.price*100)/100}`)
      }).on("mouseleave", function(event, d){ //removing the tooltip on mouseleave
        tooltip.text("")
      })
      ;

    const legend = svg.append("g")
      .attr("transform", `translate(${width - 70}, ${margin.top})`);

    const types = [...new Set(data.map(d => d["drive-wheels"]))];

    types.forEach((type, i) => {
      legend.append("rect")
          .attr("x", 0)
          .attr("y", i * 20)
          .attr("width", 15)
          .attr("height", 15)
          .attr("fill", d => color(type));

      legend.append("text")
          .attr("x", 20)
          .attr("y", i * 20 + 12)
          .text(type)
          .style("font-size", "12px")
          .attr("alignment-baseline", "middle");
  });

  // Add x-axis label
    svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - margin.top + 15)
    .style("text-anchor", "middle")
    .text("Body style");

// Add y-axis label
    svg.append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", 0 - (height / 2))
    .attr("y", margin.left/3)
    .style("text-anchor", "middle")
    .text("Price");

});