# Managing Videos in `/admin`

All three video sections on the Home page are editable inside `/admin` -> **Home Page**:

1. **Voices of Achievers** tab (`testimonials` list)
   - Controls the scrolling portrait student video testimonials.
   - Fields: `Name / Title`, `Role / Course Tag`, `Badge`, `Cover Photo` (`poster`), `Video File` (`video`).

2. **Campus Life Videos** tab (`videoGallery` list)
   - Controls the 3-card Campus Life video showcase (`The Z Podcast Studio`, `Student Journey Stories`, `Zeakus Institution Vibes!`).
   - Fields: `Title`, `Category Badge`, `Subtitle`, `Duration Label`, `Cover Photo` (`img`), `Video File` (`src`).

3. **Career Insights Videos** tab (`storyVideos` list)
   - Controls the 2 learner journey video cards inside the Career Insights & Stories section.
   - Fields: `Title`, `Category Badge`, `Subtitle`, `Duration Label`, `Cover Photo` (`img`), `Video File` (`src`).

If a video file is missing or fails to load, the popup displays `"This video is not available yet. Please check back soon."`

> **Production media note:** In production with the Django backend, configure **Cloudflare R2** (`R2_*` variables in Render) so uploaded videos persist across deploys instead of resetting on Render's ephemeral disk.
