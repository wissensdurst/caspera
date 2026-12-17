import { advisor } from "./advisor";
import { author } from "./author";
import { blogAuthor } from "./blogAuthor";
import { blogPost } from "./blogPost";
import { casperaPerson } from "./casperaPerson";
import { donor } from "./donor";
import { event } from "./event";
import { expertQuestion } from "./expertQuestion";
import { galleryAlbum } from "./galleryAlbum";
import { partner } from "./partner";
import { project } from "./project";
import { story } from "./story";
import { teamMember } from "./teamMember";

export const schemaTypes = [event, galleryAlbum, advisor, teamMember, casperaPerson, author, story, project, blogAuthor, blogPost, donor, partner, expertQuestion];
