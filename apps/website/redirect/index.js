// Sends every page of the old address (forge-app.site) to the same page on forgeai.run.
export default {
  fetch(request) {
    const url = new URL(request.url)
    return Response.redirect(`https://forgeai.run${url.pathname}${url.search}`, 301)
  }
}
