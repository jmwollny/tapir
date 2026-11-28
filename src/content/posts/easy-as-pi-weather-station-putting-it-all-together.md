---
title: Easy as PI Weather Station - putting it all together
date: 2020-11-28T16:51:49.000Z
tags:
  - node.js
  - pi
  - raspberry pi
  - REST
  - tutorial
  - weather station
  - web service
wpId: 317
---

Sorry it has taken me so long to continue with this series. There were little things that got in the way such as C\*\*\*\*\*19, and going through redundancy but lets put those little things aside and recap. [Last time](https://tapir.me.uk/?p=186) we created a web service using node [Express](https://expressjs.com/) which will be used to capture environmental data from our [Raspberry PI Sense Hat](https://pythonhosted.org/sense-hat/).

In this article we are going to hook things up by sending the data collected from the Raspberry PI, to our web service. We will also be updating our endpoints to handle the data correctly. Let's get started!

First of all open the `collector.py` file.

We are going to [POST](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/POST) the data to our web service endpoint. Find the line where we are checking if we have reached the interval and replace it with the code shown here.

```python
if minute_count == MEASUREMENT_INTERVAL:                                                                                 
    # Create the payload object                                                                                          
    payload = {                                                                                                              
      'date':dt.strftime("%Y/%m/%d %H:%M:%S"),                                                                             
      'temperature':round(temp_c,2),                                                                                       
      'pressure':round(sense.get_pressure(),2),                                                                            
      'humidity':round(sense.get_humidity(),2),                                                                        
    }                                                                                                                     
    data = urllib.urlencode(payload)                                                                                     
    request = urllib2.Request(END_POINT,data)                                                                            
    response = urllib2.urlopen(request).read()                                                                           
    print(payload)                                                                                           
    minute_count = 0;
```

We are using a couple of Python libraries called [urllib](https://docs.python.org/3/library/urllib.html) and [urllib2](https://python.readthedocs.io/en/v2.7.2/library/urllib2.html) to do the heavy lifting of encoding our payload and sending it across to our Node.js server.

All that is left is to add the new endpoint to our Node.js server to process the request and update the list to return an actual list of weather data. Exciting eh! Open up another terminal session and navigate to the `server` directory. Using your editor of choice open up the `index.js` file.

Update the endpoints as shown below.

```python
// Provide service meta data
app.get('/api/environment/meta', (req,res) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.send({
        averageTemp:averageTemp,
        count:data.length,
        lastEntry:lastEntry
    } );
} );
// List all entries
app.get('/api/environment/entries', (req,res) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.send(data);
} );
app.post('/api/environment', (req,res) => {
    if (!isValid(req.body)) {
        res.status(400).send('Invalid request, required fields missing.');
        return;
    }
    const count = data.length + 1;
    const entry = {
        id:count,
        date:req.body.date,
        temperature:req.body.temperature,
        pressure:req.body.pressure,
        humidity:req.body.humidity
    }
    lastEntry = entry;
    total += parseFloat(req.body.temperature);
    averageTemp = total / count;
    data.push(entry);
    res.json(entry);
} );
```

You may recall last time we added a dummy `/api/environment/entries` endpoint which simply returned an empty array.

Let's flesh this out. The endpoint is defined as a [POST](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/POST) method which means data is sent as part of the body of the request. We validate that we do indeed have a body then update the count metric. We then build a JSON object by pulling out the parts of the request we are interested in. Finally we update the `lastEntry` variable, work out the average temperature to date before updating our list.

With these changes in place we can run our collector and Node.js server to see the end to end implementation working in all its glory. I would recommend opening two separate terminals and laying them out side-by-side.

In the terminal for the Python collector start the data harvest using the command `python collector.py`. On your PI you should see regular temperature updates on the matrix display.

<figure class="wp-block-image aligncenter size-medium is-style-default"><img src="/wp-content/uploads/2020/11/pi-weather-station-scaled-e1606583299343-248x300.jpg" alt="Raspberry PI Weather Station" class="wp-image-350"><figcaption class="wp-element-caption">Weather station running in the Raspberry PI</figcaption></figure>

In the second terminal ensure you are in the `collector/server` directory and start the Node.js server using the command `node index.js`. If all is well you will see the message `Listening on port 3000`.

<figure class="wp-block-image size-large"><img src="/wp-content/uploads/2020/11/image-1024x425.png" alt="Terminal sessions running the collector and  Node.js server" class="wp-image-333"><figcaption class="wp-element-caption">Terminals sessions showing the collector and Node.js server running on the PI</figcaption></figure>

After a while you will see entries printed in the server console indicating that the weather data has collected from the PI and sent it to our server.

Now comes the exciting bit. We can try out our new endpoints. Open a new browser tab and check the new endpoints are functioning correctly.

[http://raspberrypi:3000/api/environment/entries](http://raspberrypi:3000/api/environment/entries)

[http://raspberrypi:3000/api/environment/meta](http://raspberrypi:3000/api/environment/meta)

<figure class="wp-block-image size-large is-style-default"><img src="/wp-content/uploads/2020/11/image-1-1024x657.png" alt="" class="wp-image-336"><figcaption class="wp-element-caption">The new endpoints shown using the RESTED Chrome extension</figcaption></figure>

Well there we have it. A simple way of using your PI to collect weather data. I hope this has been useful and inspired you to create your own projects using the PI!!
