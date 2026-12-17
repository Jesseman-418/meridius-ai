# Each entry supplies two editorial routes, an interactive route and the home page.
sites={}
def site(key,brand,palette,paths,labels,category,heading,intro,images,feature,items,story,notes,form,options):
    sites[key]=locals().copy()

site('northline','Northline','f6f4ec 142f31 e8a34c 122e30 e4e8dd','services our-work estimate',
'Services|Our work|Get an estimate','Home repairs & improvements','A better home,<br>room by <em>room.</em>',
'From a sticking door to a kitchen renovation, get a clear plan and one team to see it through.',
'kitchen interior living pipes','What needs fixing?',[
('Repairs','A door that catches, a loose cabinet or a leaking fixture. Send a short list and we’ll group jobs that can be done together.','Small jobs'),
('Renovations','Start with the room you use most. We’ll map the layout, agree on finishes and set out a sequence for the work.','Room by room'),
('Maintenance','Plan a seasonal visit for seals, fittings, paintwork and the small signs of wear that are easy to miss.','Year round')],
'Inside the work.',[
('A kitchen with room to cook','An open worktop, better task lighting and storage within reach of the hob. The existing cabinets stayed in place.'),
('A brighter sitting room','A light wall finish and a rebuilt window surround brought more daylight into the seating area.'),
('Finishing the details','New trim, repaired stair treads and a coat of paint tied the hall and living room together.')],
'What’s on your list?', 'Repairs|Renovations|Maintenance|Several jobs')

site('rye','Juniper & Rye','f7f1e5 303b2a c9ab72 1e2c21 ece2d1','kitchen our-room reservations',
'The kitchen|Our room|Reserve a table','A seasonal neighbourhood restaurant','A table worth<br><em>lingering at.</em>',
'Seasonal plates, bread from the oven and a little more time together. Join us for lunch or dinner.',
'food room dish coffee','From the kitchen',[
('Roast squash & sage','Brown butter, toasted hazelnut and a spoonful of whipped ricotta.','To start · £9'),
('Wild mushroom orzo','Pearl orzo, woodland mushrooms, lemon thyme and a crisp parmesan crumb.','Mains · £18'),
('Honey poached pear','Vanilla cream, oat crumble and a warm rye caramel.','Dessert · £8'),
('Charred garden greens','Tenderstem broccoli, preserved lemon and toasted almonds.','To start · £8'),
('Market fish','Pan-roasted catch, crushed potatoes, caper butter and dill.','Mains · £24'),
('Dark chocolate tart','Sea salt, espresso cream and candied orange.','Dessert · £9')],
'The room at Juniper',[
('Lunch by the window','The front tables catch the afternoon light. Come for a slow lunch from noon to three, Wednesday to Sunday.'),
('An evening at the long table','Supper starts at six. The centre table seats up to six, with plates to pass and room for another side.'),
('Stay for coffee','The corner seats are a little quieter. Tell us what sort of table you’d like when you request a reservation.')],
'Find your table.', '1 guest|2 guests|3 guests|4 guests|5 guests|6 guests')

site('harbour','Harbour Dental','f5faf9 123c48 116560 ffffff e0f1ec','care first-visit callback',
'Our care|Your first visit|Request a call','Family dental practice','Feel at ease<br>in the <em>chair.</em>',
'A quiet space for dental care. Meet your team, ask questions and take each step at a pace that works for you.',
'dentist dental-care','How can we help?',[
('Routine visits','Talk through any changes since your last visit and make a plan for ongoing care with the dentist.','Check-ups'),
('Restorative care','Bring your questions about an existing filling or a damaged tooth. The team will explain the available options and costs.','Consultations'),
('Family appointments','Tell us who is coming and what would make their visit more comfortable. We can talk through the appointment beforehand.','All ages')],
'Your first visit.',[
('Before you arrive','Start with a call. We can discuss appointment lengths, step-free access or a quieter time of day.'),
('In the practice','You’ll meet the team and have space to talk before an examination. Let us know if you’d like a break at any point.'),
('When you leave','We’ll go over any suggested next steps and the costs involved. Take your time to decide what works for you.')],
'Let’s talk.', 'Routine visits|Restorative care|Family appointments|First visit')

site('form','Form Athletics','101211 f3f4ee ccfa42 11140d 1b1e1b','programmes timetable trial',
'Programmes|Timetable|Book a trial','Strength & conditioning','Train with<br><em>intent.</em>',
'Build strength with a coach, a small group and a plan you can come back to every week.',
'weights training','Choose your training',[
('Strength foundations','Learn the squat, hinge and press in a coached group. Work at your own weight and build from there.','50 min · Mon'),
('Team conditioning','Partner intervals, sleds and short circuits. Choose a pace you can sustain across each round.','45 min · Wed'),
('One-to-one coaching','Set a goal with your coach, review your technique and leave with a programme for the next four weeks.','60 min · Fri')],
'This week at Form',[
('Monday · 07:00','Strength foundations'),
('Wednesday · 18:30','Team conditioning'),
('Friday · 08:00','One-to-one coaching')],
'Start training.', 'Strength foundations|Team conditioning|One-to-one coaching')

site('morrow','Morrow','f3ebe4 492733 713846 fff7ee e9d7d1','services studio consultation',
'The edit|The studio|Consultation','Independent hair studio','Hair with<br><em>character.</em>',
'Cuts, colour and care shaped around your natural texture and the way you live.',
'beauty salon hair','The service edit',[
('Cut & shape','A consultation, wash, precision cut and finish. Bring your usual parting and tell us how much time you spend styling.','60 min · £65'),
('Colour & dimension','Soft ribbons of colour or a deeper tonal shift. Book a consultation first so we can discuss your starting point.','From £120'),
('Restore & reset','A tailored conditioning treatment with a scalp massage and an unhurried blow-dry.','45 min · £48')],
'In the studio',[
('Time in the chair','Tell us what’s working, what you’re growing out and how you want your hair to move. Bring pictures if they help.'),
('A finish you can repeat','Watch the way your stylist works with your texture. We’ll take you through the steps to recreate the finish at home.'),
('Your next visit','Plan your next appointment around how your cut will grow and how often you’d like to refresh your colour.')],
'Take a seat.', 'Cut & shape|Colour & dimension|Restore & reset|I’d like advice')

site('bright','brightpath','fffaf0 19336b 254dc0 ffffff ffedac','subjects for-families start',
'Subjects|For families|Start here','One-to-one tutoring','A little help.<br>A lot more<br><em>“I get it!”</em>',
'Patient tutoring in maths, English and study skills. Bring the question that got you stuck and we’ll take it from there.',
'class study books','What are we learning?',[
('Maths','Build an understanding of fractions, algebra and problem solving by talking through one step at a time.','Try a problem'),
('English','Explore a short text, spot the details that matter and turn your ideas into a clear paragraph.','Find your voice'),
('Study skills','Break a busy week into smaller tasks. Choose what to practise and learn how to check what you remember.','Make a plan')],
'For the people cheering them on.',[
('Start with a conversation','A parent or guardian tells us what feels hard right now. A recent topic or homework question is enough to start.'),
('Choose a small goal','The tutor and learner agree on one specific skill to practise over their first few sessions.'),
('See what’s changed','We share a brief summary with families, including one idea for practice at home and a goal for the next session.')],
'Meet your tutor.', 'Maths|English|Study skills|Help us choose')

site('olive','Olive & Thread','faf9f4 343c2d 465133 fffff5 e9e8dc','collection our-story enquire',
'The collection|Our story|Enquire','Objects, clothing & gifts','The everyday<br><em>edit.</em>',
'A small collection of useful objects, relaxed pieces and gifts worth keeping.',
'ceramic clothes flowers','On the shelves',[
('Tide breakfast bowl','A low stoneware bowl in a cloud-blue glaze, sized for morning oats and evening soup.','Tableware · £26'),
('Sunday linen shirt','A loose shoulder and a soft, natural finish. Available in oat, chalk and warm sand.','Clothing · £68'),
('Poppy posy','A bright seasonal bunch, hand tied and wrapped in paper for a doorstep surprise.','Gifts · £18')],
'What earns a place here.',[
('At the table','A bowl should sit nicely in your hands, stack on a shelf and still make a Tuesday lunch feel special.'),
('In the wardrobe','We look at seams, drape and how a piece feels when you move. The best things are the ones you reach for most.'),
('For someone else','Tell us who you’re choosing for. We can put together a small selection or wrap a single piece for them.')],
'Ask the shop.', 'Tide breakfast bowl|Sunday linen shirt|Poppy posy|Gift advice')

site('field','Field & Form','f5f3ee 222e2a 344942 ffffff e6e8e1','homes guidance your-move',
'Explore homes|Guidance|Your move','Independent property advisors','Space to<br><em>put down roots.</em>',
'Explore three distinctive homes, from a garden retreat to a light-filled city apartment.',
'house modern living','Selected homes',[
('The Garden House','A glazed living room looks onto mature planting. Upstairs, the main bedroom is tucked beneath the tree canopy.','4 beds · Detached'),
('The Lightwell','A generous open kitchen and tall windows bring light deep into this two-bedroom apartment.','2 beds · Apartment'),
('Courtyard House','An open staircase connects a relaxed living space to three bedrooms and a quiet corner for work.','3 beds · House')],
'Planning your move.',[
('Begin with your week','Think about the journeys you make, who comes to visit and the room you spend the most time in. That gives us a starting brief.'),
('Build a shortlist','Compare the floor plan, natural light and outside space. Mark the details you’d like to check in person.'),
('Arrange a viewing','Choose a home and suggest a day. Bring your questions about the building, neighbourhood and next steps.')],
'Make your move.', 'The Garden House|The Lightwell|Courtyard House|Discuss my search')
