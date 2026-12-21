// Front matter from next-blog origin/main at cef1c7130c9aab35fde864ff5fafbc14ba00b5f3.
// Keep newest first, matching the blog. Markdown copies use /posts/<slug>.md.
export const blogUrl = 'https://blog.vanshsood.com';

export type BlogPost = {
  slug: string;
  title: string;
  pubDate: string;
  description?: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: 'my-agent-harness',
    title: 'My current coding agent setup',
    pubDate: '2026-12-16',
    description:
      'What I currently use to code with agents: Fable as the orchestrator I talk to, Codex building, Opus reviewing at the end.',
  },
  {
    slug: 'my-agent-stack',
    title: 'Where my agents run',
    pubDate: '2026-11-26',
    description:
      'I moved my Claude and Codex sessions off my 16 GB MacBook and onto my office PC and three Raspberry Pis. Now I can close the laptop and carry on from my phone.',
  },
  {
    slug: 'rebuilding-this-site',
    title: 'Rebuilding this site',
    pubDate: '2026-11-21',
    description:
      'I wanted a minimal text site. I ended up with a 3D walk through my life that agents built while I pointed at things in Chrome.',
  },
  {
    slug: 'project-workshop',
    title: 'Unveiling the Secrets of Project Building: A Recap of Our Workshop with Shiftkey Labs',
    pubDate: '2023-11-23T05:35:07.322Z',
    description:
      'Greetings, everyone! I recently had the pleasure of conducting a workshop titled "Tech Projects 101" at the Computer Science Building, Dalhousie University, in collaboration with Shiftkey Labs.',
  },
  {
    slug: 'git-workshop',
    title: 'Introduction to Git and Github Workshop: A Comprehensive Guide',
    pubDate: '2023-03-09T05:35:07.322Z',
    description:
      'I am excited to share with you about the Git and Github workshop that I organized today for over 20 students from Dalhousie University. The workshop aimed to introduce students to version control, Git and Github, and how they can use these tools for efficient collaboration on software development projects.',
  },
  {
    slug: 'react-workshop',
    title: 'Hosting Intro to React Workshop at Shiftkey Labs',
    pubDate: '2023-02-03T05:35:07.322Z',
    description:
      'I recently conducted a workshop on Intro to React at Shiftkey Labs, the tech entrepreneurship sandbox of Dalhousie University. The workshop covered all the basics of React JS and even included the implementation of a small to-do list application using React.',
  },
  {
    slug: 'code-in-exp',
    title: 'My Google Code-In Experience',
    pubDate: '2019-01-01T05:35:07.322Z',
    description:
      'In GCI this year there were 27 open source organisations that provided us with various bite sized tasks so that we could learn and contribute to their community.I worked with Drupal, an open source content management system that provides us with all the tools we need to build our own website.',
  },
  {
    slug: 'views-slideshow',
    title: 'Creating a slider using Views Slideshow - Drupal 8',
    pubDate: '2018-12-20T05:35:07.322Z',
    description:
      'The Views Slideshow module helps us create a slideshow for our Drupal website/blog. The slideshow can consist of not just images but texts, comments etc.',
  },
  {
    slug: 'drupal',
    title: 'From a Drop to The Largest CMS Ocean',
    pubDate: '2018-12-16T05:35:07.322Z',
    description:
      'Emerged as one of the most powerful PHP-based open source, Drupal is a very convenient platform for users all over the world across numerous industries. It helps us in enhancing publishing, managing and updating content on our websites. It delivers excellent service and quality from blogs to enterprise grade websites! Not just this, it\'s highly secure and user friendly.',
  },
  {
    slug: 'search-api',
    title: 'Working with the Search API module in Drupal 8',
    pubDate: '2018-12-16T05:35:07.322Z',
    description:
      'The Search API module provides a framework for easily creating searches on any entity known to Drupal, using any kind of search engine. For site administrators, it is a great alternative to other search solutions, since it already incorporates facetting support and the ability to use the Views module for displaying search results, filters, etc.',
  },
  {
    slug: 'simplytest',
    title: 'Testing and Reviewing simplytest.me',
    pubDate: '2018-12-16T05:35:07.322Z',
    description:
      'Simplytest.me is an online portal that gives us the liberty to test any distribution, module or theme. It creates a sandbox for Drupal and installs the projects that we require. It ensures that the usage and working of every Drupal project provides full satisfaction. It also enables us to test the projects in different versions of Drupal. Simplytest.me is an awesome tool for users, both developers and non developers. Why not be sure of the details of a distribution, module or theme you are about to integrate in your website?',
  },
  {
    slug: 'slick-carousel',
    title: 'Adding a Slider using Slick Carousel module - Drupal 8',
    pubDate: '2018-12-16T05:35:07.322Z',
    description:
      'Slick Carousel module is an amazing tool that helps us create an image slideshow with just a few easy steps. It requires the Blazy module that provides integration with bLazy to lazy load and multi-serve images to save bandwidth and server requests. It loads images faster and saves data.',
  },
  {
    slug: 'drupal-gci-promo',
    title: 'How can Drupal promote GCI/GSoC within its own community?',
    pubDate: '2018-12-01T05:35:07.322Z',
    description:
      'Events like Google Code-In and Google Summer of Code provide a great platform for students to interact with communities of various organisations. Communities of such organisations, like Drupal, interact with various contestants from around the world.',
  },
  {
    slug: 'twig-theming',
    title: 'Converting a new website to Drupal 8 theme using twig commands',
    pubDate: '2018-11-19T05:35:07.322Z',
    description:
      'Twig is a great tool with which we can integrate any HTML5 and CSS website to a drupal8 theme easily. I worked on a new website made with HTML5 and CSS, containing 4 regions: The navbar, home section, main content and a footer.',
  },
  {
    slug: 'drupal-multisite',
    title: 'Setting up 2 websites using Drupal\'s Multisite feature',
    pubDate: '2018-11-18T05:35:07.322Z',
    description:
      'The Multisite feature enables us to create multiple websites using the same root directory or the same code base. These websites are linked to one drupal folder containing the files and folders of all the websites we create. Due to this all the websites we create get linked with each other while having different structures and different content.',
  },
  {
    slug: 'geolocation',
    title: 'Working with the Geolocation module in Drupal 8',
    pubDate: '2018-11-01T05:35:07.322Z',
    description:
      'Geolocation Field provides a field type to store geographical locations as pairs of latitude and longitude (lan,lng). The Drupal 8 version also provides a views proximity search plugin. Geolocation Field can be used with all fieldable entities like nodes, users, comments, taxonomy terms, etc.',
  },
];
