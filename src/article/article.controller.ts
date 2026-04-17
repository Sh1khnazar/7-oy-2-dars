import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';

@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  // 1. Maqola yaratish
  @Post()
  create(@Body() createArticleDto: CreateArticleDto) {
    return this.articleService.create(createArticleDto);
  }

  // 2. Barcha maqolalarni ko'rish
  @Get()
  findAll() {
    return this.articleService.findAll();
  }

  // 3. Bittasini ID orqali ko'rish
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.findOne(id);
  }

  // 4. Faqat o'z maqolasini yangilash
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body('userId') userId: number, // So'rovdan userId ni ajratib olamiz
    @Body() updateArticleDto: UpdateArticleDto,
  ) {
    return this.articleService.update(id, userId, updateArticleDto);
  }

  // 5. Faqat o'z maqolasini o'chirish
  @Delete(':id')
  remove(
    @Param('id', ParseIntPipe) id: number,
    @Body('userId') userId: number, // Kim o'chirmoqchi ekanini tekshirish uchun
  ) {
    return this.articleService.remove(id, userId);
  }
}
